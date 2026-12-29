<?php

declare(strict_types=1);

namespace Tests\Feature\Catalog;

use App\Models\Color;
use App\Models\Inventory;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\Pivots\InventoryPart;
use App\Models\Product;
use App\Models\Set;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class SetContentsTest extends TestCase
{
    use RefreshDatabase;

    public function test_sets_index_hides_sets_without_contents(): void
    {
        $withParts = $this->setWithParts(['name' => 'Castle']);
        $minifigOnly = Set::factory()->create(['name' => 'Polybag']);
        DB::table('inventory_minifigs')->insert(['inventory_id' => $this->inventory($minifigOnly)->id, 'minifig_id' => Minifig::factory()->create()->id, 'quantity' => 1]);
        $bundle = Set::factory()->create(['name' => 'Bundle']);
        DB::table('inventory_sets')->insert(['inventory_id' => $this->inventory($bundle)->id, 'set_id' => $withParts->id, 'quantity' => 1]);
        $book = Set::factory()->create(['name' => 'Story book', 'num_parts' => 0]);
        $this->inventory($book);
        Set::factory()->create(['name' => 'No inventory']);

        $this->get(route('sets.index'))->assertOk()->assertInertia(fn ($page) => $page
            ->has('sets.data', 3)
            ->where('sets.data', fn ($sets) => collect($sets)->pluck('id')->sort()->values()->all() === collect([$withParts->id, $minifigOnly->id, $bundle->id])->sort()->values()->all()));

        $this->get(route('sets.index', ['q' => 'Story']))->assertOk()->assertInertia(fn ($page) => $page->has('sets.data', 0));
    }

    public function test_sitemap_lists_only_sets_with_contents(): void
    {
        $set = $this->setWithParts();
        $empty = Set::factory()->create();
        $this->inventory($empty);

        $this->get(route('sitemap.child', ['type' => 'sets', 'page' => 1]))
            ->assertOk()
            ->assertSee(route('sets.show', $set), false)
            ->assertDontSee(route('sets.show', $empty), false);
    }

    public function test_only_sets_with_contents_are_searchable(): void
    {
        $empty = Set::factory()->create();
        $this->inventory($empty);

        $this->assertTrue($this->setWithParts()->shouldBeSearchable());
        $this->assertFalse($empty->shouldBeSearchable());
        $this->assertFalse(Set::factory()->create()->shouldBeSearchable());
    }

    public function test_set_page_falls_back_to_the_newest_version_that_has_contents(): void
    {
        $set = $this->setWithParts();
        $this->inventory($set, version: 2);

        $this->get(route('sets.show', $set))->assertOk()->assertInertia(fn ($page) => $page->has('parts.data', 1)->has('subsets.data', 0));
    }

    public function test_spare_parts_are_hidden_without_changing_the_regular_quantity(): void
    {
        $set = $this->setWithParts();
        $regular = InventoryPart::query()->sole();
        $product = Product::factory()->create(['productable_type' => (new Part)->getMorphClass(), 'productable_id' => $regular->part_id, 'color_id' => $regular->color_id]);
        $spareOnly = Product::factory()->create(['productable_type' => (new Part)->getMorphClass(), 'productable_id' => Part::factory()->create()->id, 'color_id' => Color::factory()->create()->id]);
        DB::table('inventory_parts')->insert([
            ['inventory_id' => $regular->inventory_id, 'part_id' => $regular->part_id, 'color_id' => $regular->color_id, 'quantity' => 1, 'is_spare' => true],
            ['inventory_id' => $regular->inventory_id, 'part_id' => $spareOnly->productable_id, 'color_id' => $spareOnly->color_id, 'quantity' => 1, 'is_spare' => true],
        ]);

        $this->get(route('sets.show', $set))->assertOk()->assertInertia(fn ($page) => $page
            ->has('parts.data', 1)
            ->where('parts.total', 1)
            ->where('parts.data.0.quantity_in_set', 4)
            ->has('filters.colors', 1)
            ->where('filters.colors.0.id', $regular->color_id));
        $this->get(route('product.show', $product))->assertOk()->assertInertia(fn ($page) => $page->has('related_sets.data', 1));
        $this->get(route('product.show', $spareOnly))->assertOk()->assertInertia(fn ($page) => $page->has('related_sets.data', 0));
    }

    public function test_set_page_still_opens_for_a_set_without_contents(): void
    {
        $set = Set::factory()->create();
        $this->inventory($set);

        $this->get(route('sets.show', $set))->assertOk()->assertInertia(fn ($page) => $page->has('parts.data', 0)->has('minifigs.data', 0)->has('subsets.data', 0));
        $this->get(route('sets.show', Set::factory()->create()))->assertOk();
    }

    public function test_bundle_page_lists_its_sub_sets(): void
    {
        $subset = $this->setWithParts(['set_num' => '111-1']);
        $bundle = Set::factory()->create();
        DB::table('inventory_sets')->insert(['inventory_id' => $this->inventory($bundle)->id, 'set_id' => $subset->id, 'quantity' => 1]);

        $this->get(route('sets.show', $bundle))->assertOk()->assertInertia(fn ($page) => $page
            ->has('subsets.data', 1)
            ->where('subsets.data.0.id', $subset->id)
            ->where('subsets.data.0.set_num', '111-1'));
    }

    private function inventory(Set $set, int $version = 1): Inventory
    {
        return Inventory::factory()->create(['set_id' => $set->id, 'version' => $version]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function setWithParts(array $attributes = []): Set
    {
        $set = Set::factory()->create($attributes);
        DB::table('inventory_parts')->insert([
            'inventory_id' => $this->inventory($set)->id,
            'part_id' => Part::factory()->create()->id,
            'color_id' => Color::factory()->create()->id,
            'quantity' => 4,
            'is_spare' => false,
        ]);

        return $set;
    }
}
