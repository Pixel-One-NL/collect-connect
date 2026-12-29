<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Domain\Shipping\ShippingMethodResolver;
use App\Models\Color;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use App\Services\CartService;
use Database\Seeders\ShippingMethodSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class CartManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_selected_lines_can_be_removed_at_once(): void
    {
        [$a, $b, $c] = [$this->product(), $this->product(), $this->product()];
        $cart = app(CartService::class);
        foreach ([$a, $b, $c] as $product) {
            $cart->addItem($product, 2);
        }

        $notInCart = $this->product();

        $this->delete(route('cart.items.destroy-many'), ['ids' => [$a->id, $c->id, $notInCart->id]])
            ->assertRedirect()
            ->assertInertiaFlash('toast.message', '2 onderdelen verwijderd uit je mandje.')
            ->assertInertiaFlash('toast.place', 'cart');

        $this->assertSame([$b->id], app(CartService::class)->getItems()->pluck('id')->all());
    }

    public function test_bulk_remove_requires_ids(): void
    {
        $this->delete(route('cart.items.destroy-many'), ['ids' => []])->assertSessionHasErrors('ids');
    }

    public function test_the_cart_can_be_cleared(): void
    {
        app(CartService::class)->addItem($this->product(), 3);

        $this->delete(route('cart.clear'))->assertRedirect()->assertInertiaFlash('toast.place', 'cart');

        $this->assertCount(0, app(CartService::class)->getItems());
    }

    public function test_cart_lines_include_category_and_url_for_sorting_and_links(): void
    {
        $product = $this->product(category: 'Plates');
        app(CartService::class)->addItem($product, 1);

        $this->get(route('cart.show'))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('items.0.category', 'Plates')
            ->where('items.0.url', route('product.show', $product, absolute: false)));
    }

    public function test_shipping_is_free_from_the_configured_threshold(): void
    {
        $this->seed(ShippingMethodSeeder::class);
        $resolver = app(ShippingMethodResolver::class);

        config(['shop.free_shipping_from' => 2500]);
        $this->assertTrue(collect($resolver->availableForCountry('NL', 100, 2499))->every(fn (array $method): bool => $method['price_cents'] > 0));
        $this->assertTrue(collect($resolver->availableForCountry('NL', 100, 2500))->every(fn (array $method): bool => $method['price_cents'] === 0));

        config(['shop.free_shipping_from' => null]);
        $this->assertTrue(collect($resolver->availableForCountry('NL', 100, 99999))->every(fn (array $method): bool => $method['price_cents'] > 0));
    }

    private function product(string $category = 'Bricks'): Product
    {
        $part = Part::factory()->create(['part_category_id' => PartCategory::factory()->create(['name' => $category])->id, 'weight_grams' => 1]);

        return Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 50,
            'price' => 10,
        ]);
    }
}
