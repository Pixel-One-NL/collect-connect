<?php

declare(strict_types=1);

namespace App\Domain\Shipping;

use App\Models\ShippingMethod;
use Locale;
use ResourceBundle;

/**
 * Translates between the admin form (rates per country) and the columns
 * `rate_bands`, `country_regions`, `countries`, `country_ids` and `price_cents`.
 *
 * Imported methods group countries in Bricqer zones such as EUR1. Such a zone
 * stays one row in the form and keeps its countries; a rate for a separate
 * country takes that country out of its zone.
 */
class ShippingRateMapper
{
    /** Codes in the ICU region list that are not countries. */
    private const array NOT_COUNTRIES = ['AC', 'CP', 'CQ', 'DG', 'EA', 'EU', 'EZ', 'IC', 'QO', 'TA', 'UN', 'XA', 'XB', 'ZZ'];

    /** @return array<string, string> ISO code => Dutch name, NL and BE first */
    public static function countryOptions(): array
    {
        $countries = [];
        foreach (ResourceBundle::create('nl', 'ICUDATA-region')?->get('Countries') ?? [] as $code => $name) {
            if (preg_match('/^[A-Z]{2}$/', (string) $code) && ! in_array($code, self::NOT_COUNTRIES, true)) {
                $countries[$code] = (string) $name;
            }
        }
        asort($countries);

        return ['NL' => 'Nederland', 'BE' => 'België', ...$countries];
    }

    /** @return array<string, string> countries plus the Bricqer zones this method already uses */
    public static function rateOptions(?ShippingMethod $method): array
    {
        $zones = [];
        foreach ($method->rate_bands ?? [] as $band) {
            $zone = $band['shipping_code'];
            if (! self::isCountry($zone)) {
                $zones[$zone] = 'Bricqer-zone '.$zone.' ('.count(array_keys($method->country_regions ?? [], $zone, true)).' landen)';
            }
        }

        return [...$zones, ...self::countryOptions()];
    }

    /** @return array{rates: list<array{country: string, weight_max: int, price: string}>, bricqer_countries: list<array{country: string, id: int}>} */
    public static function toForm(ShippingMethod $method): array
    {
        $rates = [];
        foreach ($method->rate_bands ?? [] as $band) {
            $rates[] = ['country' => $band['shipping_code'], 'weight_max' => (int) $band['weight_max'], 'price' => self::price($band['price'])];
        }
        $countryIds = [];
        foreach (self::editableCountryIds($method) as $country => $id) {
            $countryIds[] = ['country' => $country, 'id' => $id];
        }

        return ['rates' => $rates, 'bricqer_countries' => $countryIds];
    }

    /**
     * @param  array<int|string, array{country: string, weight_max: int|string, price: float|int|string}>  $rates
     * @param  array<int|string, array{country: string, id: int|string}>  $bricqerCountries
     * @return array{rate_bands: list<array{shipping_code: string, weight_min: int, weight_max: int, price: string}>, country_regions: array<string, string>, countries: list<string>, country_ids: array<string, int>, price_cents: int}
     */
    public static function toAttributes(array $rates, array $bricqerCountries = [], ?ShippingMethod $method = null): array
    {
        $bands = [];
        foreach (collect($rates)->groupBy('country') as $code => $codeRates) {
            $minimum = 0;
            foreach ($codeRates->sortBy(fn (array $rate): int => (int) $rate['weight_max']) as $rate) {
                $bands[] = ['shipping_code' => (string) $code, 'weight_min' => $minimum, 'weight_max' => (int) $rate['weight_max'], 'price' => self::price($rate['price'])];
                $minimum = (int) $rate['weight_max'] + 1;
            }
        }

        $codes = array_values(array_unique(array_column($bands, 'shipping_code')));
        $regions = array_filter($method->country_regions ?? [], fn (string $zone): bool => in_array($zone, $codes, true));
        foreach (array_filter($codes, self::isCountry(...)) as $country) {
            $regions[$country] = $country;
        }

        $countryIds = $method === null ? [] : array_intersect_key(array_diff_key($method->country_ids ?? [], self::editableCountryIds($method)), $regions);
        foreach ($bricqerCountries as $row) {
            $countryIds[$row['country']] = (int) $row['id'];
        }

        return [
            'rate_bands' => $bands,
            'country_regions' => $regions,
            'countries' => array_keys($regions),
            'country_ids' => $countryIds,
            'price_cents' => $bands === [] ? 0 : (int) round(min(array_map(floatval(...), array_column($bands, 'price'))) * 100),
        ];
    }

    /** @param array<int|string, array{country?: string|null, weight_max?: int|string|null}> $rates */
    public static function hasDuplicates(array $rates): bool
    {
        $keys = array_map(fn (array $rate): string => ($rate['country'] ?? '').'|'.(int) ($rate['weight_max'] ?? 0), $rates);

        return count($keys) !== count(array_unique($keys));
    }

    /**
     * Country ids of zone countries stay out of the form (an import holds
     * hundreds of them) and are kept as long as their zone has a rate.
     *
     * @return array<string, int>
     */
    private static function editableCountryIds(ShippingMethod $method): array
    {
        return array_filter(
            $method->country_ids ?? [],
            fn (string $country): bool => ($method->country_regions[$country] ?? $country) === $country,
            ARRAY_FILTER_USE_KEY,
        );
    }

    private static function isCountry(string $code): bool
    {
        return strlen($code) === 2 && Locale::getDisplayRegion('-'.$code, 'nl') !== $code;
    }

    private static function price(float|int|string $price): string
    {
        return number_format((float) $price, 2, '.', '');
    }
}
