<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Models\Color;
use App\Models\Part;
use App\Models\Product;
use App\Services\CartService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartBatchTest extends TestCase
{
    use RefreshDatabase;

    public function test_several_colours_can_be_added_in_one_request(): void
    {
        $part = Part::factory()->create();
        $red = $this->variant($part, stock: 100);
        $blue = $this->variant($part, stock: 5);

        $this->post(route('cart.items.store-many'), ['items' => [
            ['product_id' => $red->id, 'quantity' => 20],
            ['product_id' => $blue->id, 'quantity' => 8],
        ]])->assertRedirect()->assertInertiaFlash('toast.title', 'Toegevoegd aan je mandje')->assertInertiaFlash('toast.message', '25 stuks in 2 kleuren');

        $quantities = app(CartService::class)->getItems()->pluck('quantity', 'id');
        $this->assertSame(20, $quantities[$red->id]);
        $this->assertSame(5, $quantities[$blue->id], 'quantity is capped at stock');
    }

    public function test_sold_out_colours_are_skipped(): void
    {
        $part = Part::factory()->create();
        $available = $this->variant($part, stock: 10);
        $soldOut = $this->variant($part, stock: 0);

        $this->post(route('cart.items.store-many'), ['items' => [
            ['product_id' => $available->id, 'quantity' => 2],
            ['product_id' => $soldOut->id, 'quantity' => 2],
        ]])->assertRedirect();

        $this->assertSame([$available->id], app(CartService::class)->getItems()->pluck('id')->all());
    }

    public function test_only_sold_out_colours_shows_an_error(): void
    {
        $soldOut = $this->variant(Part::factory()->create(), stock: 0);

        $this->post(route('cart.items.store-many'), ['items' => [['product_id' => $soldOut->id, 'quantity' => 1]]])
            ->assertRedirect()
            ->assertInertiaFlash('toast.type', 'error')
            ->assertInertiaFlash('toast.place', 'cart');

        $this->assertCount(0, app(CartService::class)->getItems());
    }

    public function test_items_are_validated(): void
    {
        $product = $this->variant(Part::factory()->create(), stock: 10);

        $this->post(route('cart.items.store-many'), ['items' => []])->assertSessionHasErrors('items');
        $this->post(route('cart.items.store-many'), ['items' => [['product_id' => $product->id, 'quantity' => 0]]])->assertSessionHasErrors('items.0.quantity');
        $this->post(route('cart.items.store-many'), ['items' => [['product_id' => 999999, 'quantity' => 1]]])->assertSessionHasErrors('items.0.product_id');
        $this->post(route('cart.items.store-many'), ['items' => [
            ['product_id' => $product->id, 'quantity' => 1],
            ['product_id' => $product->id, 'quantity' => 1],
        ]])->assertSessionHasErrors('items.0.product_id');
    }

    private function variant(Part $part, int $stock): Product
    {
        return Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => $stock,
            'price' => 5,
        ]);
    }
}
