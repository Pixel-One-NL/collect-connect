<?php

declare(strict_types=1);

namespace Tests\Feature\Api;

use App\Models\Color;
use App\Models\Element;
use App\Models\Inventory;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\Pivots\PartColor;
use App\Models\Product;
use App\Models\Set;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Scout\EngineManager;
use RuntimeException;
use Tests\TestCase;

class SearchControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_searches_products_by_name(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);
        $this->partWithColors('Blue Plate 1x2', '3023', [['color' => 'Blue', 'price' => 99, 'stock' => 4]]);

        $this->getJson('/api/search?q=red')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.title', 'Red Brick 2x4')
            ->assertJsonPath('data.products.0.lego_number', '3001')
            ->assertJsonPath('data.products.0.priceMin', 150)
            ->assertJsonPath('data.products.0.sibling_colors.0.stock', 10);
    }

    public function test_it_searches_products_by_bricklink_number(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);
        $this->partWithColors('Blue Plate 1x2', '3023', [['color' => 'Blue', 'price' => 99, 'stock' => 4]]);

        $this->getJson('/api/search?q=3023')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.title', 'Blue Plate 1x2');
    }

    public function test_it_searches_products_by_element_id(): void
    {
        $part = $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);
        $this->partWithColors('Blue Plate 1x2', '3023', [['color' => 'Blue', 'price' => 99, 'stock' => 4]]);
        Element::factory()->create(['element_id' => '300121', 'part_id' => $part->id, 'color_id' => $part->products()->value('color_id')]);

        $this->getJson('/api/search?q=300121')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.title', 'Red Brick 2x4');
    }

    public function test_element_id_finds_a_product_on_a_part_sharing_its_bricklink_number(): void
    {
        $productPart = $this->partWithColors('Brick 2 x 4', '3001', [['color' => 'Bright Light Yellow', 'price' => 10, 'stock' => 3], ['color' => 'Red', 'price' => 10, 'stock' => 3]]);
        $elementPart = Part::factory()->create(['rebrickable_id' => '3001', 'bricklink_id' => '3001']);
        $yellowProduct = $productPart->products()->whereHas('color', fn ($color) => $color->where('name', 'Bright Light Yellow'))->firstOrFail();
        Element::factory()->create(['element_id' => '6373312', 'part_id' => $elementPart->id, 'color_id' => $yellowProduct->color_id]);

        $this->getJson('/api/search?q=6373312')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.title', 'Brick 2 x 4')
            ->assertJsonPath('data.products.0.id', $yellowProduct->id);
    }

    public function test_it_searches_products_by_sibling_rebrickable_number_and_design_id(): void
    {
        $this->partWithColors('Brick 2 x 4', '3001', [['color' => 'Red', 'price' => 10, 'stock' => 3]]);
        $sibling = Part::factory()->create(['rebrickable_id' => '3001a', 'bricklink_id' => '3001']);
        Element::factory()->create(['part_id' => $sibling->id, 'design_id' => '98765']);

        foreach (['3001a', '98765'] as $number) {
            $this->getJson("/api/search?q={$number}")
                ->assertOk()
                ->assertJsonCount(1, 'data.products')
                ->assertJsonPath('data.products.0.title', 'Brick 2 x 4');
        }
    }

    public function test_it_groups_color_variants_of_a_part_into_one_result(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [
            ['color' => 'Blue', 'price' => 150, 'stock' => 5],
            ['color' => 'Azure', 'price' => 200, 'stock' => 3],
        ]);

        $this->getJson('/api/search?q=brick')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonCount(2, 'data.products.0.sibling_colors')
            ->assertJsonPath('data.products.0.sibling_colors.0.color.name', 'Azure')
            ->assertJsonPath('data.products.0.sibling_colors.0.stock', 3)
            ->assertJsonPath('data.products.0.sibling_colors.1.color.name', 'Blue')
            ->assertJsonPath('data.products.0.priceMin', 150)
            ->assertJsonPath('data.products.0.priceMax', 200);
    }

    public function test_it_searches_minifigs_by_name_and_bricklink_id(): void
    {
        $luke = Minifig::factory()->create([
            'name' => 'Luke Skywalker',
            'bricklink_id' => 'sw0001',
            'rebrickable_id' => 'fig-000100',
        ]);
        $han = Minifig::factory()->create([
            'name' => 'Han Solo',
            'bricklink_id' => 'sw0002',
        ]);
        Product::factory()->create([
            'productable_type' => $luke->getMorphClass(),
            'productable_id' => $luke->id,
            'color_id' => Color::factory(),
            'stock' => 2,
            'price' => 1000,
        ]);
        Product::factory()->create([
            'productable_type' => $han->getMorphClass(),
            'productable_id' => $han->id,
            'color_id' => Color::factory(),
            'stock' => 1,
            'price' => 900,
        ]);

        $this->getJson('/api/search?q=luke')
            ->assertOk()
            ->assertJsonCount(1, 'data.minifigs')
            ->assertJsonPath('data.minifigs.0.title', 'Luke Skywalker')
            ->assertJsonPath('data.minifigs.0.lego_number', 'sw0001')
            ->assertJsonPath('data.minifigs.0.type', 'minifig');

        $this->getJson('/api/search?q=sw0002')
            ->assertOk()
            ->assertJsonCount(1, 'data.minifigs')
            ->assertJsonPath('data.minifigs.0.title', 'Han Solo');
    }

    public function test_it_links_minifig_results_to_their_product_when_available(): void
    {
        $minifig = Minifig::factory()->create([
            'name' => 'Darth Vader',
            'bricklink_id' => 'sw0003',
        ]);
        $product = Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'price' => 1250,
            'stock' => 4,
        ]);

        $this->getJson('/api/search?q=vader')
            ->assertOk()
            ->assertJsonCount(1, 'data.minifigs')
            ->assertJsonPath('data.minifigs.0.priceMin', 1250)
            ->assertJsonPath('data.minifigs.0.id', $product->id)
            ->assertJsonPath('data.minifigs.0.url', route('product.show', $product, absolute: false));
    }

    public function test_it_hides_minifigs_without_in_stock_products(): void
    {
        $minifig = Minifig::factory()->create([
            'name' => 'Out Of Stock Dude',
            'bricklink_id' => 'sw0099',
        ]);
        Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'stock' => 0,
            'price' => 500,
        ]);

        $this->getJson('/api/search?q=dude')
            ->assertOk()
            ->assertJsonCount(0, 'data.minifigs');
    }

    public function test_minifig_search_images_use_cloudflare_thumb_not_bricqer_cdn(): void
    {
        $minifig = Minifig::factory()->create([
            'name' => 'Media Fig',
            'bricklink_id' => 'sw0100',
            'cloudflare_image_id' => 'testing-minifig-1',
        ]);

        Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'stock' => 3,
            'price' => 800,
        ]);

        $response = $this->getJson('/api/search?q=media');
        $response->assertOk()->assertJsonCount(1, 'data.minifigs');

        $response->assertJsonPath('data.minifigs.0.image', 'https://imagedelivery.net/test-hash/testing-minifig-1/thumb');
    }

    public function test_it_keeps_part_products_and_minifigs_in_separate_buckets(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);

        $minifig = Minifig::factory()->create([
            'name' => 'Red Soldier',
            'bricklink_id' => 'cas001',
        ]);
        Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'price' => 500,
            'stock' => 2,
        ]);

        $this->getJson('/api/search?q=red')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonCount(1, 'data.minifigs')
            ->assertJsonPath('data.products.0.title', 'Red Brick 2x4')
            ->assertJsonPath('data.minifigs.0.title', 'Red Soldier');
    }

    public function test_it_returns_sets_alongside_products_and_minifigs(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);
        $minifig = Minifig::factory()->create(['name' => 'Red Guard', 'bricklink_id' => 'cas002']);
        Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory(),
            'stock' => 2,
            'price' => 400,
        ]);
        $set = Set::factory()->create(['name' => 'Red Castle', 'set_num' => '375-1']);
        Inventory::factory()->create(['set_id' => $set->id])->minifigs()->attach($minifig, ['quantity' => 1]);
        Set::factory()->create(['name' => 'Red key chain', 'set_num' => '850000-1']);

        $this->getJson('/api/search?q=red')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonCount(1, 'data.minifigs')
            ->assertJsonCount(1, 'data.sets')
            ->assertJsonPath('data.sets.0.name', 'Red Castle');
    }

    public function test_it_understands_dutch_words_colours_and_sizes(): void
    {
        $this->partWithColors('Plate 2 x 4', '3020', [
            ['color' => 'Red', 'price' => 10, 'stock' => 5],
            ['color' => 'Blue', 'price' => 10, 'stock' => 5],
        ]);
        $this->partWithColors('Plate 2 x 4 Special', '9999', [['color' => 'Blue', 'price' => 10, 'stock' => 5]]);

        foreach (['3020 plate 2x4', 'rode plaat 2x4', 'rode plaat'] as $query) {
            $this->getJson('/api/search?q='.urlencode($query))
                ->assertOk()
                ->assertJsonCount(1, 'data.products')
                ->assertJsonPath('data.products.0.title', 'Plate 2 x 4');
        }
    }

    public function test_it_falls_back_to_the_database_when_the_search_engine_fails(): void
    {
        $this->partWithColors('Plate 2 x 4', '3020', [['color' => 'Red', 'price' => 10, 'stock' => 5]]);
        app(EngineManager::class)->extend('broken', fn () => throw new RuntimeException('Search engine down'));
        config(['scout.driver' => 'broken']);

        $this->getJson('/api/search?q=plate')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonCount(0, 'data.minifigs')
            ->assertJsonCount(0, 'data.sets');
    }

    public function test_it_returns_empty_for_a_blank_query(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);
        Minifig::factory()->create(['name' => 'Luke', 'bricklink_id' => 'sw0001']);

        $this->getJson('/api/search?q=')
            ->assertOk()
            ->assertJsonPath('data.products', [])
            ->assertJsonPath('data.minifigs', [])
            ->assertJsonPath('data.sets', []);
    }

    public function test_it_returns_empty_when_nothing_matches(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 10]]);
        Minifig::factory()->create(['name' => 'Luke', 'bricklink_id' => 'sw0001']);

        $this->getJson('/api/search?q=nonexistent')
            ->assertOk()
            ->assertJsonPath('data.products', [])
            ->assertJsonPath('data.minifigs', [])
            ->assertJsonPath('data.sets', []);
    }

    public function test_it_excludes_out_of_stock_products_from_search(): void
    {
        $this->partWithColors('Red Brick 2x4', '3001', [['color' => 'Red', 'price' => 150, 'stock' => 0]]);
        $this->partWithColors('Blue Plate 1x2', '3023', [['color' => 'Blue', 'price' => 99, 'stock' => 4]]);

        $this->getJson('/api/search?q=red')
            ->assertOk()
            ->assertJsonCount(0, 'data.products');

        $this->getJson('/api/search?q=blue')
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.title', 'Blue Plate 1x2');
    }

    public function test_part_cards_use_a_color_that_has_an_image_when_the_matched_color_has_none(): void
    {
        $part = Part::factory()->create([
            'name' => 'Warm Brick 2x4',
            'bricklink_id' => '3001',
        ]);

        $warmPink = Color::factory()->create(['name' => 'Warm Pink']);
        $red = Color::factory()->create(['name' => 'Red']);

        // Warm Pink has a pivot but no image at all; Red is fully imported.
        PartColor::factory()->create([
            'part_id' => $part->id,
            'color_id' => $warmPink->id,
        ]);
        PartColor::factory()->create([
            'part_id' => $part->id,
            'color_id' => $red->id,
            'cloudflare_image_id' => 'testing-part-color-red',
        ]);

        // Created last so the search engine returns the imageless color first
        // and the controller has to look past it.
        $redProduct = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => $red->id,
            'price' => 13,
            'stock' => 4,
        ]);
        $warmPinkProduct = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => $warmPink->id,
            'price' => 100,
            'stock' => 4,
        ]);

        $response = $this->getJson('/api/search?q=warm')->assertOk();

        $response->assertJsonCount(1, 'data.products');

        // The card represents the part through the color that has an image.
        $response->assertJsonPath('data.products.0.id', $redProduct->id);
        $response->assertJsonPath('data.products.0.url', route('product.show', $redProduct, absolute: false));

        $response->assertJsonPath('data.products.0.image', 'https://imagedelivery.net/test-hash/testing-part-color-red/large');

        // The imageless color still appears as a sibling, just without a thumbnail.
        $siblings = collect($response->json('data.products.0.sibling_colors'));
        $this->assertNull($siblings->firstWhere('id', $warmPinkProduct->id)['image']);
    }

    public function test_part_cards_fall_back_to_another_color_image_when_only_one_variant_matches(): void
    {
        $part = Part::factory()->create([
            'name' => 'Warm Brick 2x4',
            'bricklink_id' => '3001',
        ]);

        $warmPink = Color::factory()->create(['name' => 'Warm Pink']);
        $red = Color::factory()->create(['name' => 'Red']);

        PartColor::factory()->create([
            'part_id' => $part->id,
            'color_id' => $warmPink->id,
        ]);
        PartColor::factory()->create([
            'part_id' => $part->id,
            'color_id' => $red->id,
            'cloudflare_image_id' => 'testing-part-color-red',
        ]);

        // Only the imageless color is sellable, so it is the only candidate.
        $warmPinkProduct = Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => $warmPink->id,
            'price' => 100,
            'stock' => 4,
        ]);
        Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => $red->id,
            'price' => 13,
            'stock' => 0,
        ]);

        $response = $this->getJson('/api/search?q=warm')->assertOk();

        $response->assertJsonCount(1, 'data.products');
        $response->assertJsonPath('data.products.0.id', $warmPinkProduct->id);

        $response->assertJsonPath('data.products.0.image', 'https://imagedelivery.net/test-hash/testing-part-color-red/large');
    }

    /**
     * @param  list<array{color: string, price: int, stock: int}>  $variants
     */
    private function partWithColors(string $name, string $bricklinkId, array $variants): Part
    {
        $part = Part::factory()->create([
            'name' => $name,
            'bricklink_id' => $bricklinkId,
        ]);

        foreach ($variants as $variant) {
            $color = Color::factory()->create(['name' => $variant['color']]);

            Product::factory()->create([
                'productable_type' => $part->getMorphClass(),
                'productable_id' => $part->id,
                'color_id' => $color->id,
                'price' => $variant['price'],
                'stock' => $variant['stock'],
            ]);
        }

        return $part;
    }
}
