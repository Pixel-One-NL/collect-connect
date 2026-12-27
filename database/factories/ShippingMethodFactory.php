<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Domain\Shipping\ShippingRateMapper;
use App\Models\ShippingMethod;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ShippingMethod>
 */
class ShippingMethodFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => 'PostNL Pakket',
            'code' => ShippingMethod::MANUAL_CODE_PREFIX.fake()->unique()->slug(3),
            'track_trace' => true,
            'is_active' => true,
            ...ShippingRateMapper::toAttributes([['country' => 'NL', 'weight_max' => 23000, 'price' => '6.95']]),
        ];
    }

    /** A row created by the Bricqer import, with countries grouped in zones. */
    public function imported(): static
    {
        return $this->state([
            'bricqer_id' => fake()->unique()->numberBetween(1000, 999999),
            'code' => null,
            'countries' => ['NL', 'BE', 'DE', 'US'],
            'country_regions' => ['NL' => 'NL', 'BE' => 'EUR1', 'DE' => 'EUR1', 'US' => 'WORLD'],
            'country_ids' => ['NL' => 1, 'BE' => 2, 'DE' => 3, 'US' => 4],
            'rate_bands' => [
                ['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 100, 'price' => '3.95'],
                ['shipping_code' => 'NL', 'weight_min' => 101, 'weight_max' => 2000, 'price' => '6.95'],
                ['shipping_code' => 'EUR1', 'weight_min' => 0, 'weight_max' => 2000, 'price' => '9.95'],
            ],
        ]);
    }

    public function inactive(): static
    {
        return $this->state(['is_active' => false]);
    }
}
