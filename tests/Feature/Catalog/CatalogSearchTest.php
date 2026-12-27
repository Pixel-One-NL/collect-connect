<?php

declare(strict_types=1);

namespace Tests\Feature\Catalog;

use App\Models\Color;
use App\Models\Inventory;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\Product;
use App\Models\Set;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CatalogSearchTest extends TestCase
{
    use RefreshDatabase;

    /** @var array<string, Color> */
    private array $colors = [];

    /** @var array<string, Product> */
    private array $products = [];

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['Red', 'Dark Red', 'Reddish Brown', 'Blue', 'Dark Blue', 'Black', 'Light Bluish Gray', 'Trans-Clear', 'Yellow', '(Not Applicable)'] as $name) {
            $this->colors[$name] = Color::factory()->create(['name' => $name]);
        }

        $this->part('plate 1x1 red', '3024', 'Plate 1 x 1', 'Red', stock: 5);
        $this->part('plate 1x1 blue', '3024', 'Plate 1 x 1', 'Blue', stock: 50);
        $this->part('plate 1x10', '4477', 'Plate 1 x 10', 'Black');
        $this->part('plate 11x1', '9911', 'Plate 11 x 1', 'Black');
        $this->part('plate 2x4', '3020', 'Plate 2 x 4', 'Red');
        $this->part('tile', '3070b', 'Tile 1 x 1 with Groove', 'Black');
        $this->part('cheese', '54200', 'Brick Sloped 30° 1 x 1 x 2/3 (Cheese Slope)', 'Trans-Clear');
        $this->part('brick red', '3001', 'Brick 2 x 4', 'Dark Red', stock: 90);
        $this->part('brick blue', '3001', 'Brick 2 x 4', 'Dark Blue', stock: 9);
        $this->part('brick print', '3001pb01', 'Brick 2 x 4 Lowered', 'Reddish Brown', stock: 900);
        $this->part('head', '3626', 'Minifig Head [Plain]', 'Yellow');
        $this->part('headlight', '4070', 'Brick Special 1 x 1 with Headlight', 'Yellow');
        $this->part('axle', '3705', 'Technic Axle 4', 'Black');
        $this->part('glass', '60601', 'Glass for Window 1 x 2 x 2 Flat', 'Trans-Clear');
        $this->part('tyre', '3139', 'Tyre 14 x 4 Smooth', 'Black');
        $this->part('headband', '9001', 'Headband Ninja', 'Light Bluish Gray');

        $minifig = Minifig::factory()->create(['name' => 'Luke Skywalker, Tan Shirt', 'bricklink_id' => 'sw0001']);
        $this->products['luke'] = Product::factory()->create([
            'productable_type' => $minifig->getMorphClass(), 'productable_id' => $minifig->id,
            'color_id' => $this->colors['(Not Applicable)']->id, 'stock' => 5,
        ]);
    }

    /**
     * @param  list<string>  $expected
     */
    #[DataProvider('searches')]
    public function test_every_word_must_match_the_name_a_number_or_the_colour(string $query, array $expected): void
    {
        $this->assertEqualsCanonicalizing($expected, $this->search(['q' => $query]));
    }

    /**
     * @return array<string, array{string, list<string>}>
     */
    public static function searches(): array
    {
        return [
            'number, name and size' => ['3024 plate 1x1', ['plate 1x1 red', 'plate 1x1 blue']],
            'spaced size' => ['plate 1 x 1', ['plate 1x1 red', 'plate 1x1 blue']],
            'multiplication sign' => ['plate 1×1', ['plate 1x1 red', 'plate 1x1 blue']],
            'longer size' => ['1x1x2/3', ['cheese']],
            'reversed size' => ['plate 4x2', ['plate 2x4']],
            'Dutch colour, English name' => ['rode plate 2x4', ['plate 2x4']],
            'English colour and number' => ['red 3001', ['brick red']],
            'Dutch colour skips Reddish and Lowered' => ['rood', ['plate 1x1 red', 'plate 2x4', 'brick red']],
            'Dutch part' => ['blauwe steen 2x4', ['brick blue']],
            'compound colour' => ['donkerblauwe steen', ['brick blue']],
            'compound colour in two words' => ['donker blauw', ['brick blue']],
            'part type and colour' => ['zwarte tegel', ['tile']],
            'as is an axle, not glass' => ['as', ['axle']],
            'band is a tyre, not a headband' => ['band', ['tyre']],
            'transparent colours' => ['doorzichtig raam', ['glass']],
            'minifig head' => ['minifiguur hoofd', ['head']],
            'minifigs count as minifiguur' => ['minifiguur luke', ['luke']],
            'minifig number' => ['sw0001', ['luke']],
            'English plural' => ['plates 1x10', ['plate 1x10']],
            'stop words' => ['tegel met groove', ['tile']],
            'part of a word' => ['chees', ['cheese']],
            'a word that matches nothing' => ['3024 tile', []],
            'placeholder colour is no colour' => ['applicable', []],
            'wildcards are literal' => ['%', []],
            'only punctuation' => ['!?', []],
        ];
    }

    #[DataProvider('popularSearches')]
    public function test_every_popular_search_finds_products(string $query): void
    {
        $this->assertNotEmpty($this->search(['q' => $query]), "Popular search [{$query}] finds nothing.");
    }

    /**
     * @return array<string, array{string}>
     */
    public static function popularSearches(): array
    {
        $shop = require dirname(__DIR__, 3).'/config/shop.php';

        return array_combine($shop['popular_searches'], array_map(fn (string $query): array => [$query], $shop['popular_searches']));
    }

    public function test_the_best_matches_come_first_unless_another_sort_is_chosen(): void
    {
        $this->assertSame(['plate 2x4', 'plate 1x1 red', 'brick red'], $this->search(['q' => 'red']));
        $this->assertSame(['brick red', 'brick blue', 'brick print'], $this->search(['q' => '3001']));
        $this->assertSame(['brick print', 'brick red', 'brick blue'], $this->search(['q' => '3001', 'sort' => 'stock']));

        $this->get(route('catalog.search', ['q' => 'red']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('active.sort', 'relevance')->has('sorts', 6));
    }

    public function test_number_and_name_modes_only_match_that_field(): void
    {
        $this->assertEqualsCanonicalizing(['brick red', 'brick blue', 'brick print'], $this->search(['q' => '3001', 'mode' => 'nummer']));
        $this->assertSame([], $this->search(['q' => 'rood', 'mode' => 'nummer']));
        $this->assertSame([], $this->search(['q' => 'rood', 'mode' => 'naam']));
        $this->assertSame(['tile'], $this->search(['q' => 'tegel 1x1', 'mode' => 'naam']));
        $this->assertSame([], $this->search(['q' => '3024', 'mode' => 'naam']));
    }

    public function test_facets_follow_the_search(): void
    {
        $this->get(route('catalog.search', ['q' => 'steen 2x4', 'sort' => 'price_asc']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('total', 3)
                ->where('active.sort', 'price_asc')
                ->where('filters.colors', fn ($colors): bool => collect($colors)->where('count', '>', 0)->pluck('name')->sort()->values()->all() === ['Dark Blue', 'Dark Red', 'Reddish Brown']));
    }

    public function test_colour_mode_accepts_dutch_names(): void
    {
        $this->get(route('catalog.search', ['q' => 'rood', 'mode' => 'kleur']))
            ->assertRedirect(route('catalog.parts', ['colors' => [$this->colors['Red']->id]]));
        $this->get(route('catalog.search', ['q' => 'donker blauw', 'mode' => 'kleur']))
            ->assertRedirect(route('catalog.parts', ['colors' => [$this->colors['Dark Blue']->id]]));
        // No colour is called just "Gray".
        $this->get(route('catalog.search', ['q' => 'grijs', 'mode' => 'kleur']))
            ->assertRedirect(route('catalog.parts', ['colors' => [$this->colors['Light Bluish Gray']->id]]));
        $this->get(route('catalog.search', ['q' => 'yell', 'mode' => 'kleur']))
            ->assertRedirect(route('catalog.parts', ['colors' => [$this->colors['Yellow']->id]]));
    }

    public function test_a_set_number_without_matching_products_opens_the_set_finder(): void
    {
        $falcon = $this->set('75192-1', 'Millennium Falcon');
        $this->set('3001-1', 'Same number as a brick');

        foreach (['75192', '75192-1'] as $number) {
            $this->get(route('catalog.search', ['q' => $number]))->assertRedirect(route('sets.index', ['q' => $number]));
            $this->get(route('sets.index', ['q' => $number]))
                ->assertInertia(fn (AssertableInertia $page) => $page->has('sets.data', 1)->where('sets.data.0.id', $falcon->id));
        }

        $this->get(route('catalog.search', ['q' => '3001']))->assertOk();
        $this->get(route('catalog.search', ['q' => '99999']))->assertOk();
        $this->get(route('sets.index', ['q' => '%']))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('sets.data', 0));
    }

    private function set(string $number, string $name): Set
    {
        $set = Set::factory()->create(['set_num' => $number, 'name' => $name]);
        $inventory = Inventory::factory()->create(['set_id' => $set->id]);
        DB::table('inventory_minifigs')->insert(['inventory_id' => $inventory->id, 'minifig_id' => Minifig::factory()->create()->id, 'quantity' => 1]);

        return $set;
    }

    /**
     * Names of the products found, in order.
     *
     * @param  array<string, string>  $parameters
     * @return list<string>
     */
    private function search(array $parameters): array
    {
        $found = [];

        $this->get(route('catalog.search', $parameters))
            ->assertOk()
            ->assertInertia(function (AssertableInertia $page) use (&$found): void {
                $found = array_column($page->toArray()['props']['products']['data'], 'id');
            });

        $names = array_flip(array_map(fn (Product $product): int => $product->id, $this->products));

        return array_map(fn (int $id): string => $names[$id], $found);
    }

    private function part(string $key, string $number, string $name, string $color, int $stock = 10): void
    {
        $part = Part::query()->firstWhere('bricklink_id', $number)
            ?? Part::factory()->create(['name' => $name, 'bricklink_id' => $number, 'rebrickable_id' => "rb{$number}"]);

        $this->products[$key] = Product::factory()->create([
            'productable_type' => $part->getMorphClass(), 'productable_id' => $part->id,
            'color_id' => $this->colors[$color]->id, 'stock' => $stock,
        ]);
    }
}
