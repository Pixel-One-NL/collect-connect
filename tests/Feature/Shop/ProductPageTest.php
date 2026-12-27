<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Models\Color;
use App\Models\Element;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_shows_a_part_product_page(): void
    {
        $part = Part::factory()->create([
            'name' => 'Brick 2x4',
            'bricklink_id' => '3001',
        ]);
        $product = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 5,
            'price' => 150,
        ]);

        $this->get(route('product.show', $product))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop/product')
                ->has('product')
                ->where('product.data.id', $product->id)
                ->where('product.data.title', 'Brick 2x4')
                ->where('product.data.type', 'part'));
    }

    public function test_a_part_product_page_lists_its_element_ids(): void
    {
        $part = Part::factory()->create();
        $color = Color::factory()->create();
        $product = Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'color_id' => $color->id, 'stock' => 5]);
        Element::factory()->create(['element_id' => '300121', 'part_id' => $part->id, 'color_id' => $color->id]);
        Element::factory()->create(['element_id' => '4211389', 'part_id' => $part->id, 'color_id' => $color->id]);
        Element::factory()->create(['element_id' => '300123', 'part_id' => $part->id]);

        $this->get(route('product.show', $product))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('product.data.attributes', fn ($attributes) => collect($attributes)->contains(['label' => 'Element-ID', 'value' => '300121, 4211389'])));
    }

    public function test_it_shows_a_minifig_product_page_without_part_colors_relationship_error(): void
    {
        $minifig = Minifig::factory()->create([
            'name' => 'Luke Skywalker',
            'bricklink_id' => 'sw0001',
        ]);
        $product = Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'stock' => 3,
            'price' => 1250,
        ]);

        $this->get(route('product.show', $product))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('shop/product')
                ->has('product')
                ->where('product.data.id', $product->id)
                ->where('product.data.title', 'Luke Skywalker')
                ->where('product.data.type', 'minifig')
                ->where('product.data.lego_number', 'sw0001')
                ->where('product.data.category_link', ['label' => 'Minifiguren', 'url' => route('catalog.minifigs', absolute: false)]));
    }

    public function test_a_part_links_to_its_category_collection_page(): void
    {
        $category = PartCategory::factory()->create(['name' => 'Bricks']);
        $part = Part::factory()->create(['part_category_id' => $category->id]);
        $product = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 5,
        ]);

        $this->get(route('product.show', $product))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('product.data.category_link.label', 'Bricks')
                ->where('product.data.category_link.url', route('catalog.parts', ['category_id' => $category->id], absolute: false)));
    }

    public function test_every_color_variant_is_listed_with_stock_price_and_purchasability(): void
    {
        $part = Part::factory()->create();
        $current = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 5,
            'price' => 100,
        ]);
        $soldOut = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 0,
            'price' => 200,
        ]);
        $inactive = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 9,
            'price' => 300,
            'is_active' => false,
        ]);

        $this->get(route('product.show', $current))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('product.data.sibling_colors', 3)
                ->where('product.data.sibling_colors', fn ($siblings): bool => collect($siblings)->keyBy('id')->map(fn (array $sibling): array => [
                    $sibling['stock'], $sibling['price'], $sibling['purchasable'],
                ])->all() === [
                    $current->id => [5, 100, true],
                    $soldOut->id => [0, 200, false],
                    $inactive->id => [0, 300, false],
                ]));
    }

    public function test_printed_variants_of_a_part_are_listed(): void
    {
        $plain = Part::factory()->create(['bricklink_id' => '3024']);
        $printed = Part::factory()->create(['bricklink_id' => '3024pb026']);
        $other = Part::factory()->create(['bricklink_id' => '30240']);
        $product = Product::factory()->create(['productable_type' => $plain->getMorphClass(), 'productable_id' => $plain->id, 'stock' => 5]);
        $printedProduct = Product::factory()->create(['productable_type' => $printed->getMorphClass(), 'productable_id' => $printed->id, 'stock' => 3]);
        Product::factory()->create(['productable_type' => $other->getMorphClass(), 'productable_id' => $other->id, 'stock' => 3]);

        $this->get(route('product.show', $product))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('print_variants.data', 1)
                ->where('print_variants.data.0.id', $printedProduct->id));
    }

    public function test_it_shows_the_manufacturer_and_only_a_configured_safety_warning(): void
    {
        $part = Part::factory()->create();
        $product = Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'stock' => 5]);

        $this->get(route('product.show', $product))->assertInertia(fn (Assert $page) => $page
            ->where('product_safety.manufacturer.name', 'LEGO System A/S')
            ->where('product_safety.manufacturer.address', 'Aastvej 1, 7190 Billund, Denemarken')
            ->where('product_safety.manufacturer.email', 'product.compliance@LEGO.com')
            ->where('product_safety.warning', null)
            ->where('shop.returnDays', 14));

        config(['product_safety.warning' => 'Bevat kleine onderdelen.']);

        $this->get(route('product.show', $product))->assertInertia(fn (Assert $page) => $page
            ->where('product_safety.warning', 'Bevat kleine onderdelen.'));
    }

    public function test_the_official_eu_guarantee_notice_is_unmodified(): void
    {
        $this->assertSame('5b154e76ecd3b38c60f0f3d895336dee8a437f3a2f62a4f827af48d0d2502a7d', hash_file('sha256', public_path('images/eu-wettelijke-garantie-nl.png')));
        $this->assertSame('697d54b05d73d97888a2321cd6b8a1a5202a0248d3f966c6cd2b71e99ba69ccf', hash_file('sha256', public_path('documents/eu-wettelijke-garantie-nl.pdf')));
    }
}
