<?php

declare(strict_types=1);

namespace Tests\Feature\Domain\Shipping;

use App\Domain\Shipping\ShippingRateMapper;
use App\Models\ShippingMethod;
use Tests\TestCase;

class ShippingRateMapperTest extends TestCase
{
    public function test_rates_are_stored_as_connected_bands_per_country(): void
    {
        $this->assertSame([
            'rate_bands' => [
                ['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 500, 'price' => '3.95'],
                ['shipping_code' => 'NL', 'weight_min' => 501, 'weight_max' => 2000, 'price' => '6.50'],
                ['shipping_code' => 'BE', 'weight_min' => 0, 'weight_max' => 2000, 'price' => '9.95'],
            ],
            'country_regions' => ['NL' => 'NL', 'BE' => 'BE'],
            'countries' => ['NL', 'BE'],
            'country_ids' => ['NL' => 7],
            'price_cents' => 395,
        ], ShippingRateMapper::toAttributes([
            ['country' => 'NL', 'weight_max' => '2000', 'price' => 6.5],
            ['country' => 'NL', 'weight_max' => '500', 'price' => '3.95'],
            ['country' => 'BE', 'weight_max' => 2000, 'price' => '9.95'],
        ], [['country' => 'NL', 'id' => '7']]));
    }

    public function test_an_unchanged_imported_method_keeps_its_zones_and_ids(): void
    {
        $method = ShippingMethod::factory()->imported()->make();
        $form = ShippingRateMapper::toForm($method);

        $this->assertSame([['country' => 'NL', 'id' => 1]], $form['bricqer_countries']);
        $this->assertStringContainsString('EUR1 (2 landen)', ShippingRateMapper::rateOptions($method)['EUR1']);

        $attributes = ShippingRateMapper::toAttributes($form['rates'], $form['bricqer_countries'], $method);
        $this->assertEquals($method->rate_bands, $attributes['rate_bands']);
        // US had no rate, so it was never deliverable.
        $this->assertEquals(['NL' => 'NL', 'BE' => 'EUR1', 'DE' => 'EUR1'], $attributes['country_regions']);
        $this->assertEquals(['NL' => 1, 'BE' => 2, 'DE' => 3], $attributes['country_ids']);
    }

    public function test_a_country_rate_takes_the_country_out_of_its_zone(): void
    {
        $method = ShippingMethod::factory()->imported()->make();
        $rates = [...ShippingRateMapper::toForm($method)['rates'], ['country' => 'BE', 'weight_max' => 1000, 'price' => '5']];
        $attributes = ShippingRateMapper::toAttributes($rates, [['country' => 'NL', 'id' => 1]], $method);

        $this->assertEquals(['NL' => 'NL', 'BE' => 'BE', 'DE' => 'EUR1'], $attributes['country_regions']);
        $this->assertSame(2, $attributes['country_ids']['BE']);
    }

    public function test_country_options_start_with_the_shop_countries_and_hold_only_countries(): void
    {
        $options = ShippingRateMapper::countryOptions();

        $this->assertSame(['NL', 'BE'], array_slice(array_keys($options), 0, 2));
        $this->assertSame('Duitsland', $options['DE']);
        $this->assertArrayNotHasKey('EU', $options);
    }
}
