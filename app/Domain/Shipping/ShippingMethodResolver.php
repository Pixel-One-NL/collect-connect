<?php

declare(strict_types=1);

namespace App\Domain\Shipping;

use App\Models\ShippingMethod;
use Illuminate\Validation\ValidationException;

class ShippingMethodResolver
{
    /**
     * Shipping methods for a country and parcel weight. From the configured
     * free-shipping threshold (`shop.free_shipping_from`) every method is free.
     *
     * @return list<array{id:int, name:string, price_cents:int, code:string, track_trace:bool}>
     */
    public function availableForCountry(string $country, ?float $weightGrams = null, int $subtotalCents = 0): array
    {
        $country = strtoupper($country);
        if ($weightGrams === null || $weightGrams < 0) {
            throw ValidationException::withMessages(['shipping_method_id' => 'Het gewicht van een artikel ontbreekt. Neem contact op voor verzending.']);
        }
        $methods = [];
        foreach (ShippingMethod::query()->where('is_active', true)->get() as $method) {
            $region = ($method->country_regions ?? [])[$country] ?? null;
            $rate = $region === null ? null : $this->rateForWeight($method, $region, $weightGrams);
            if ($rate === null) {
                continue;
            }
            $price = $this->qualifiesForFreeShipping($subtotalCents) ? 0 : (int) round((float) $rate['price'] * 100);
            $methods[] = ['id' => $method->id, 'name' => $method->name, 'price_cents' => $price, 'code' => (string) $region, 'track_trace' => $method->track_trace];
        }
        if ($methods === []) {
            throw ValidationException::withMessages(['shipping_method_id' => 'Er is geen geldige verzendmethode voor dit land en gewicht.']);
        }

        return array_values(collect($methods)->sortBy('price_cents')->all());
    }

    /** @return array{id:int, name:string, price_cents:int, code:string, track_trace:bool} */
    public function resolve(int $shippingMethodId, string $country, ?float $weightGrams = null, int $subtotalCents = 0): array
    {
        foreach ($this->availableForCountry($country, $weightGrams, $subtotalCents) as $method) {
            if ($method['id'] === $shippingMethodId) {
                return $method;
            }
        }
        throw ValidationException::withMessages(['shipping_method_id' => 'Kies een geldige verzendmethode voor dit land.']);
    }

    /**
     * The band with the lowest maximum weight that still fits. `weight_min` is
     * ignored on purpose: weights are fractional, so bands like 0-100 and
     * 101-2000 would leave no rate for 100.5 grams. With equal maxima the
     * cheapest band wins.
     *
     * @return array{shipping_code: string, weight_min: int, weight_max: int, price: string}|null
     */
    private function rateForWeight(ShippingMethod $method, string $region, float $weightGrams): ?array
    {
        return collect($method->rate_bands ?? [])
            ->filter(fn (array $rate): bool => $rate['shipping_code'] === $region && $weightGrams <= $rate['weight_max'])
            ->sortBy(fn (array $rate): array => [(int) $rate['weight_max'], (float) $rate['price']])
            ->first();
    }

    public function qualifiesForFreeShipping(int $subtotalCents): bool
    {
        $threshold = config('shop.free_shipping_from');

        return is_int($threshold) && $threshold > 0 && $subtotalCents >= $threshold;
    }
}
