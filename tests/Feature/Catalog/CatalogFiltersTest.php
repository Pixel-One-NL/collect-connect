<?php

declare(strict_types=1);

namespace Tests\Feature\Catalog;

use App\Models\Color;
use App\Models\Inventory;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Models\Product;
use App\Models\Set;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class CatalogFiltersTest extends TestCase
{
    use RefreshDatabase;

    public function test_multiple_categories_and_colours_can_be_combined(): void
    {
        $plates = PartCategory::factory()->create();
        $tiles = PartCategory::factory()->create();
        $bricks = PartCategory::factory()->create();
        $red = Color::factory()->create(['bricklink_color_id' => '5']);
        $blue = Color::factory()->create(['bricklink_color_id' => '7']);

        $redPlate = $this->part($plates, $red);
        $blueTile = $this->part($tiles, $blue);
        $this->part($bricks, $red);
        $this->part($tiles, Color::factory()->create(['bricklink_color_id' => '9']));

        $this->get(route('catalog.parts', ['categories' => [$plates->id, $tiles->id], 'colors' => [$red->id, $blue->id]]))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('shop/catalog')
                ->where('total', 2)
                ->where('active.categories', [$plates->id, $tiles->id])
                ->where('active.count', 4)
                ->has('products.data', 2)
                ->where('products.data', fn ($data): bool => collect($data)->pluck('id')->sort()->values()->all() === collect([$redPlate->id, $blueTile->id])->sort()->values()->all()),
            );
    }

    public function test_legacy_single_value_parameters_still_filter(): void
    {
        $category = PartCategory::factory()->create();
        $this->part($category, Color::factory()->create());
        $this->part(PartCategory::factory()->create(), Color::factory()->create());

        $this->get(route('catalog.parts', ['category_id' => $category->id]))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('total', 1)->where('title', $category->name));
    }

    public function test_out_of_stock_products_only_show_when_the_stock_toggle_is_off(): void
    {
        $category = PartCategory::factory()->create();
        $this->part($category, Color::factory()->create(), stock: 0);
        $this->part($category, Color::factory()->create(), stock: 4);

        $this->get(route('catalog.parts'))->assertInertia(fn (AssertableInertia $page) => $page->where('total', 1)->where('active.in_stock', true));
        $this->get(route('catalog.parts', ['in_stock' => 0]))->assertInertia(fn (AssertableInertia $page) => $page->where('total', 2)->where('active.in_stock', false));
    }

    public function test_minimum_stock_and_price_range_filter_the_listing(): void
    {
        $category = PartCategory::factory()->create();
        $cheapPlenty = $this->part($category, Color::factory()->create(), stock: 500, price: 3);
        $this->part($category, Color::factory()->create(), stock: 20, price: 3);
        $this->part($category, Color::factory()->create(), stock: 900, price: 40);

        $this->get(route('catalog.parts', ['min_stock' => 1, 'price_min' => '0.01', 'price_max' => '0.10']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('total', 1)
                ->where('products.data.0.id', $cheapPlenty->id)
                ->where('active.min_stock', true)
                ->where('active.price_min', 1)
                ->where('active.price_max', 10)
                ->where('filters.priceRange', ['min' => 3, 'max' => 40]),
            );
    }

    public function test_listing_can_be_sorted_by_price_and_name(): void
    {
        $category = PartCategory::factory()->create();
        $expensive = $this->part($category, Color::factory()->create(), price: 90, name: 'Brick 2 x 4');
        $cheap = $this->part($category, Color::factory()->create(), price: 2, name: 'Tile 1 x 1');

        $this->get(route('catalog.parts', ['sort' => 'price_asc']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('products.data.0.id', $cheap->id)->where('active.sort', 'price_asc'));

        $this->get(route('catalog.parts', ['sort' => 'name']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('products.data.0.id', $expensive->id));

        $this->get(route('catalog.parts', ['sort' => 'nonsense']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('active.sort', 'stock')->has('sorts', 5));
    }

    public function test_facet_counts_ignore_their_own_filter(): void
    {
        $plates = PartCategory::factory()->create();
        $tiles = PartCategory::factory()->create();
        $red = Color::factory()->create(['bricklink_color_id' => '5']);
        $this->part($plates, $red);
        $this->part($plates, Color::factory()->create(['bricklink_color_id' => '6']));
        $this->part($tiles, $red);

        $this->get(route('catalog.parts', ['categories' => [$plates->id]]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('total', 2)
                ->where('filters.categories', fn ($categories): bool => collect($categories)->firstWhere('id', $tiles->id)['count'] === 1
                    && collect($categories)->firstWhere('id', $plates->id)['count'] === 2)
                ->where('filters.colors', fn ($colors): bool => collect($colors)->firstWhere('id', $red->id)['count'] === 1),
            );
    }

    /**
     * SQLite tolerates `select products.*, count(*)` but MySQL's only_full_group_by
     * does not (staging 500, Sentry COCO-1K), so assert the SQL shape directly.
     */
    public function test_facet_and_price_range_queries_only_select_aggregated_columns(): void
    {
        $this->part(PartCategory::factory()->create(), Color::factory()->create());
        $aggregates = [];
        DB::listen(function (QueryExecuted $query) use (&$aggregates): void {
            if (preg_match('/count\(\*\)|min\(products\.price\)/i', $query->sql) === 1) {
                $aggregates[] = $query->sql;
            }
        });

        foreach (['catalog.parts', 'catalog.minifigs', 'catalog.new'] as $route) {
            $this->get(route($route))->assertOk();
        }
        $this->get(route('catalog.search', ['q' => 'brick']))->assertOk();

        $this->assertNotEmpty($aggregates);
        foreach ($aggregates as $sql) {
            $this->assertStringNotContainsString('products".*', $sql);
            $this->assertStringNotContainsString('`products`.*', $sql);
        }
    }

    public function test_a_search_keeps_its_mode_when_filters_are_added(): void
    {
        $this->get(route('catalog.search', ['q' => '3024', 'mode' => 'nummer']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('active.mode', 'nummer'));

        $this->get(route('catalog.search', ['q' => 'plate']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('active.mode', null));
    }

    public function test_a_category_group_filters_on_all_its_categories(): void
    {
        $group = PartCategoryGroup::factory()->create(['name' => 'Basisstenen', 'slug' => 'basisstenen']);
        $plates = PartCategory::factory()->create(['part_category_group_id' => $group->id]);
        $tiles = PartCategory::factory()->create(['part_category_group_id' => $group->id]);
        $this->part($plates, Color::factory()->create());
        $this->part($tiles, Color::factory()->create());
        $this->part(PartCategory::factory()->create(), Color::factory()->create());

        $this->get(route('catalog.parts', ['group' => 'basisstenen']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('total', 2)
                ->where('title', 'Basisstenen')
                ->where('filters.groups.0.slug', 'basisstenen')
                ->where('filters.groups.0.category_ids', fn ($ids): bool => collect($ids)->sort()->values()->all() === [$plates->id, $tiles->id]),
            );

        $this->get(route('catalog.parts', ['group' => 'bestaat-niet']))->assertInertia(fn (AssertableInertia $page) => $page->where('total', 0));
    }

    public function test_minifigs_filter_and_sort_on_the_year_they_first_appeared(): void
    {
        $old = $this->minifig(year: 1984);
        $new = $this->minifig(year: 2019);

        $this->get(route('catalog.minifigs', ['year_from' => 1978, 'year_to' => 1989]))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('total', 1)->where('products.data.0.id', $old->id));

        $this->get(route('catalog.minifigs', ['sort' => 'year_desc']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('products.data.0.id', $new->id)->has('sorts', 5));
    }

    public function test_invalid_filter_values_are_ignored(): void
    {
        $this->part(PartCategory::factory()->create(), Color::factory()->create());

        $this->get(route('catalog.parts', ['categories' => ['abc', '-3'], 'price_min' => 'x', 'year_from' => '12']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('total', 1)->where('active.categories', [])->where('active.price_min', null)->where('active.count', 0));
    }

    private function part(PartCategory $category, Color $color, int $stock = 50, int $price = 5, ?string $name = null): Product
    {
        $part = Part::factory()->create(['part_category_id' => $category->id, 'name' => $name ?? fake()->words(3, true)]);

        return Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            'color_id' => $color->id,
            'stock' => $stock,
            'price' => $price,
        ]);
    }

    private function minifig(int $year): Product
    {
        $minifig = Minifig::factory()->create();
        $set = Set::factory()->create(['year' => $year]);
        $inventory = Inventory::factory()->create(['set_id' => $set->id]);
        $inventory->minifigs()->attach($minifig->id, ['quantity' => 1]);

        return Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(),
            'productable_id' => $minifig->id,
            'color_id' => Color::factory()->create()->id,
            'stock' => 3,
            'price' => 500,
        ]);
    }
}
