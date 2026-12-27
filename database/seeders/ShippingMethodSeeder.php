<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Shipping\ShippingRateMapper;
use App\Models\ShippingMethod;
use Illuminate\Database\Seeder;

/**
 * Starting configuration for the shop, safe to run in every environment and
 * more than once: existing rows are never changed back to these rates.
 */
class ShippingMethodSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['code' => 'manual-postnl-letterbox', 'name' => 'PostNL Brievenbuspakje', 'maximum' => 2000, 'prices' => ['NL' => '3.95']],
            ['code' => 'manual-postnl-parcel', 'name' => 'PostNL Pakket', 'maximum' => 23000, 'prices' => ['NL' => '6.95', 'BE' => '9.95']],
        ] as $option) {
            $rates = [];
            foreach ($option['prices'] as $country => $price) {
                $rates[] = ['country' => $country, 'weight_max' => $option['maximum'], 'price' => $price];
            }

            ShippingMethod::query()->firstOrCreate(['code' => $option['code']], [
                'name' => $option['name'],
                'track_trace' => true,
                'is_active' => true,
                ...ShippingRateMapper::toAttributes($rates),
            ]);
        }

        ShippingMethod::query()->whereIn('code', ['demo-postnl-letterbox', 'demo-postnl-parcel'])->update(['is_active' => false]);

        ShippingMethod::query()->imported()->where('is_active', true)->get()
            ->filter(fn (ShippingMethod $method): bool => blank($method->rate_bands))
            ->each(fn (ShippingMethod $method) => $method->update(['is_active' => false]));
    }
}
