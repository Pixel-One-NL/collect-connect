<?php

declare(strict_types=1);

namespace Tests\Feature\Models;

use App\Models\Color;
use App\Models\Element;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductSearchableTest extends TestCase
{
    use RefreshDatabase;

    public function test_to_searchable_array_works_for_minifig_products(): void
    {
        $minifig = Minifig::factory()->create([
            'name' => 'Luke Skywalker',
            'bricklink_id' => 'sw0001',
        ]);

        $product = Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'stock' => 5,
            'price' => 250,
        ]);

        $document = $product->toSearchableArray();

        $this->assertSame((string) $product->id, $document['id']);
        $this->assertSame('Luke Skywalker', $document['name']);
        $this->assertSame('sw0001', $document['bricklink_id']);
        $this->assertSame('minifig', $document['type']);
        $this->assertSame(0, $document['category_id']);
        $this->assertSame('', $document['category_name']);
        $this->assertSame(5, $document['stock']);
        $this->assertSame(250, $document['price']);
    }

    public function test_to_searchable_array_includes_part_category(): void
    {
        $category = PartCategory::factory()->create(['name' => 'Bricks']);
        $part = Part::factory()->create([
            'name' => 'Brick 2x4',
            'bricklink_id' => '3001',
            'part_category_id' => $category->id,
        ]);

        $product = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
            'stock' => 10,
            'price' => 15,
        ]);

        $document = $product->toSearchableArray();

        $this->assertSame('part', $document['type']);
        $this->assertSame($category->id, $document['category_id']);
        $this->assertSame('Bricks', $document['category_name']);
        $this->assertSame('Brick 2x4', $document['name']);
        $this->assertSame('3001', $document['bricklink_id']);
    }

    public function test_to_searchable_array_includes_element_ids_for_the_product_color(): void
    {
        $part = Part::factory()->create();
        [$red, $blue] = Color::factory()->count(2)->create();
        $product = Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'color_id' => $red->id]);
        Element::factory()->create(['element_id' => '4211389', 'part_id' => $part->id, 'color_id' => $red->id]);
        Element::factory()->create(['element_id' => '300121', 'part_id' => $part->id, 'color_id' => $red->id]);
        Element::factory()->create(['element_id' => '300123', 'part_id' => $part->id, 'color_id' => $blue->id]);

        $this->assertSame(['300121', '4211389'], $product->toSearchableArray()['element_ids']);
    }

    public function test_to_searchable_array_includes_numbers_of_parts_sharing_the_bricklink_number(): void
    {
        $part = Part::factory()->create(['rebrickable_id' => '3556', 'bricklink_id' => '3001']);
        $sibling = Part::factory()->create(['rebrickable_id' => '3001', 'bricklink_id' => '3001']);
        $color = Color::factory()->create();
        $product = Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'color_id' => $color->id]);
        Element::factory()->create(['element_id' => '6373312', 'part_id' => $sibling->id, 'color_id' => $color->id, 'design_id' => '3001']);
        Element::factory()->create(['element_id' => '300121', 'part_id' => $sibling->id, 'design_id' => '98765']);

        $document = $product->toSearchableArray();

        $this->assertSame(['6373312'], $document['element_ids']);
        $this->assertSame(['3001', '3556', '98765'], $document['part_numbers']);
    }

    public function test_make_all_searchable_using_eager_loads_part_category_only_for_parts(): void
    {
        $category = PartCategory::factory()->create(['name' => 'Plates']);
        $part = Part::factory()->create([
            'name' => 'Plate 1x2',
            'part_category_id' => $category->id,
        ]);
        $minifig = Minifig::factory()->create(['name' => 'Han Solo']);

        Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => Color::factory(),
        ]);
        Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
        ]);

        $products = (new Product)->makeAllSearchableUsing(Product::query())->get();

        $this->assertCount(2, $products);

        foreach ($products as $product) {
            $this->assertNotEmpty($product->toSearchableArray());
        }
    }
}
