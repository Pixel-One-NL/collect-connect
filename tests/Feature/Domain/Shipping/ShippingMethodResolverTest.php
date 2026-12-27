<?php

declare(strict_types=1);

namespace Tests\Feature\Domain\Shipping;

use App\Domain\Shipping\ShippingMethodResolver;
use App\Models\ShippingMethod;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ShippingMethodResolverTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{float, int}> */
    public static function weights(): array
    {
        return [
            'zero' => [0.0, 395],
            'on the maximum' => [100.0, 395],
            'in the gap between two bands' => [100.5, 695],
            'inside overlapping bands' => [1500.0, 695],
            'only the heaviest band' => [2000.1, 1295],
        ];
    }

    #[DataProvider('weights')]
    public function test_the_lowest_band_that_fits_is_used(float $weight, int $expected): void
    {
        ShippingMethod::factory()->create(['rate_bands' => [
            ['shipping_code' => 'NL', 'weight_min' => 1000, 'weight_max' => 10000, 'price' => '12.95'],
            ['shipping_code' => 'NL', 'weight_min' => 1, 'weight_max' => 100, 'price' => '3.95'],
            ['shipping_code' => 'NL', 'weight_min' => 101, 'weight_max' => 2000, 'price' => '6.95'],
            ['shipping_code' => 'BE', 'weight_min' => 0, 'weight_max' => 50, 'price' => '1.00'],
        ]]);

        $this->assertSame([$expected], array_column(app(ShippingMethodResolver::class)->availableForCountry('nl', $weight), 'price_cents'));
    }

    public function test_active_manual_and_imported_methods_are_offered_in_every_environment(): void
    {
        $this->app->instance('env', 'production');
        $manual = ShippingMethod::factory()->create();
        $imported = ShippingMethod::factory()->imported()->create();
        ShippingMethod::factory()->inactive()->create();

        $this->assertSame([$imported->id, $manual->id], array_column(app(ShippingMethodResolver::class)->availableForCountry('NL', 50), 'id'));
        $this->assertSame([$imported->id], array_column(app(ShippingMethodResolver::class)->availableForCountry('BE', 50), 'id'));
    }

    public function test_too_heavy_parcels_have_no_method(): void
    {
        ShippingMethod::factory()->create();

        $this->expectException(ValidationException::class);
        app(ShippingMethodResolver::class)->availableForCountry('NL', 23000.1);
    }
}
