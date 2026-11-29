<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SharedShopPropsTest extends TestCase
{
    use RefreshDatabase;

    public function test_shop_details_are_shared_with_every_page(): void
    {
        config([
            'shop.contact.phone' => '030 123 4567',
            'shop.free_shipping_from' => 2500,
            'shop.same_day_cutoff' => '16:00',
        ]);

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('shop.contact.phone', '030 123 4567')
                ->where('shop.freeShippingFrom', 2500)
                ->where('shop.sameDayCutoff', '16:00')
                ->has('shop.paymentBadges')
                ->has('shop.popularSearches'),
            );
    }

    public function test_unset_shop_details_are_shared_as_null(): void
    {
        config(['shop.contact.email' => null, 'shop.free_shipping_from' => null]);

        $this->get(route('home'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('shop.contact.email', null)
                ->where('shop.freeShippingFrom', null),
            );
    }
}
