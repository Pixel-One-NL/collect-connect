<?php

declare(strict_types=1);

namespace Tests\Feature\Domain\Shipping;

use App\Domain\Shipping\ShippingMethodResolver;
use App\Models\ShippingMethod;
use Database\Seeders\ShippingMethodSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShippingMethodSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_the_starting_rates_in_production_too(): void
    {
        $this->app->instance('env', 'production');
        app(ShippingMethodSeeder::class)->run();

        $resolver = app(ShippingMethodResolver::class);
        $this->assertSame([395, 695], array_column($resolver->availableForCountry('NL', 2000), 'price_cents'));
        $this->assertSame([695], array_column($resolver->availableForCountry('NL', 2001), 'price_cents'));
        $this->assertSame([995], array_column($resolver->availableForCountry('BE', 23000), 'price_cents'));
        $this->assertSame(2, ShippingMethod::query()->where('track_trace', true)->count());
    }

    public function test_a_rerun_keeps_admin_edits(): void
    {
        $this->seed(ShippingMethodSeeder::class);
        $parcel = ShippingMethod::query()->where('code', 'manual-postnl-parcel')->firstOrFail();
        $parcel->update(['name' => 'Pakket', 'is_active' => false, 'rate_bands' => [['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 1, 'price' => '1.00']]]);

        $this->seed(ShippingMethodSeeder::class);

        $this->assertDatabaseCount('shipping_methods', 2);
        $this->assertEquals($parcel->fresh()->getAttributes(), $parcel->getAttributes());
    }

    public function test_it_deactivates_demo_and_unusable_imported_methods_only(): void
    {
        $demo = ShippingMethod::factory()->create(['code' => 'demo-postnl-parcel']);
        $unusable = ShippingMethod::factory()->imported()->create(['code' => 'D', 'rate_bands' => null]);
        $usable = ShippingMethod::factory()->imported()->create();

        $this->seed(ShippingMethodSeeder::class);

        $this->assertFalse($demo->fresh()->is_active);
        $this->assertFalse($unusable->fresh()->is_active);
        $this->assertTrue($usable->fresh()->is_active);
    }
}
