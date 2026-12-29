<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Http\Resources\Product\ProductResource;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Models\Product;
use App\Services\NavigationMenu;
use Database\Seeders\PartCategoryGroupSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NavigationMenuTest extends TestCase
{
    use RefreshDatabase;

    public function test_parts_menu_lists_part_categories_with_purchasable_products(): void
    {
        $bricks = $this->categoryWithProduct('Bricks', ['stock' => 5, 'is_active' => true]);
        $plates = $this->categoryWithProduct('Plates', ['stock' => 3, 'is_active' => true]);

        $this->get(route('catalog.parts'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('navigation.0.id', 'parts')
                ->where('navigation.0.href', '/onderdelen')
                ->missing('navigation.0.source')
                ->has('navigation.0.children', 2)
                ->where('navigation.0.children.0', [
                    'id' => "parts-category-{$bricks->id}",
                    'label' => 'Bricks',
                    'href' => "/onderdelen?category_id={$bricks->id}",
                ])
                ->where('navigation.0.children.1.label', 'Plates')
                ->where('navigation.0.children.1.href', "/onderdelen?category_id={$plates->id}"));
    }

    public function test_parts_menu_hides_categories_without_purchasable_products(): void
    {
        PartCategory::factory()->create(['name' => 'Empty']);
        $this->categoryWithProduct('Out of stock', ['stock' => 0, 'is_active' => true]);
        $this->categoryWithProduct('Inactive', ['stock' => 5, 'is_active' => false]);

        $this->get(route('catalog.parts'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('navigation.0.children', 0));
    }

    public function test_parts_menu_lists_groups_with_their_picked_categories(): void
    {
        $technic = PartCategoryGroup::factory()->create(['name' => 'Technic', 'slug' => 'technic', 'color' => '#5f6670', 'sort_order' => 2]);
        $bricks = PartCategoryGroup::factory()->create(['name' => 'Stenen', 'slug' => 'stenen', 'color' => null, 'sort_order' => 1]);
        PartCategoryGroup::factory()->create(['name' => 'Leeg']);

        $this->categoryWithProduct('Axles', ['stock' => 1, 'is_active' => true])->update(['part_category_group_id' => $technic->id, 'menu_order' => 2]);
        $pins = $this->categoryWithProduct('Pins', ['stock' => 1, 'is_active' => true]);
        $pins->update(['part_category_group_id' => $technic->id, 'menu_order' => 1]);
        $this->categoryWithProduct('Bushes', ['stock' => 1, 'is_active' => true])->update(['part_category_group_id' => $technic->id]);
        $this->categoryWithProduct('Slopes', ['stock' => 1, 'is_active' => true])->update(['part_category_group_id' => $bricks->id]);

        $this->get(route('catalog.parts'))
            ->assertInertia(fn ($page) => $page
                ->where('navigation.0.count', 4)
                ->has('navigation.0.children', 2)
                ->where('navigation.0.children.0.label', 'Stenen')
                ->where('navigation.0.children.0.color', null)
                ->where('navigation.0.children.0.children.0.label', 'Slopes')
                ->where('navigation.0.children.1.href', '/onderdelen?group=technic')
                ->where('navigation.0.children.1.color', '#5f6670')
                ->has('navigation.0.children.1.children', 2)
                ->where('navigation.0.children.1.children.0.href', "/onderdelen?category_id={$pins->id}")
                ->where('navigation.0.children.1.children.1.label', 'Axles'));
    }

    public function test_changing_a_group_refreshes_the_cached_menu(): void
    {
        $group = PartCategoryGroup::factory()->create(['name' => 'Oud']);
        $this->categoryWithProduct('Bricks', ['stock' => 1, 'is_active' => true])->update(['part_category_group_id' => $group->id]);
        $menu = app(NavigationMenu::class);
        $this->assertSame('Oud', $menu->items()[0]['children'][0]['label']);

        $group->update(['name' => 'Nieuw']);

        $this->assertSame('Nieuw', $menu->items()[0]['children'][0]['label']);
    }

    public function test_seeder_fills_the_groups_without_undoing_later_changes(): void
    {
        $own = PartCategoryGroup::factory()->create();
        $pins = PartCategory::factory()->create(['rebrickable_id' => '53']);
        $moved = PartCategory::factory()->create(['rebrickable_id' => '46', 'part_category_group_id' => $own->id]);

        $this->seed(PartCategoryGroupSeeder::class);
        PartCategoryGroup::query()->where('slug', 'technic')->update(['color' => '#000000']);
        $this->seed(PartCategoryGroupSeeder::class);

        $this->assertSame('technic', $pins->fresh()->group->slug);
        $this->assertSame(1, $pins->fresh()->menu_order);
        $this->assertSame($own->id, $moved->fresh()->part_category_group_id);
        $this->assertSame(10, PartCategoryGroup::query()->count());
        $this->assertDatabaseHas(PartCategoryGroup::class, ['slug' => 'technic', 'color' => '#000000']);
    }

    public function test_product_page_names_the_group_of_the_category(): void
    {
        $group = PartCategoryGroup::factory()->create(['name' => 'Technic', 'slug' => 'technic', 'color' => '#5f6670']);
        $category = $this->categoryWithProduct('Pins', ['stock' => 1, 'is_active' => true]);
        $category->update(['part_category_group_id' => $group->id]);
        $product = Product::query()->firstOrFail();

        $this->get(ProductResource::make($product->load('productable.partCategory', 'color'))->resolve()['url'])
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('product.data.category_group', ['label' => 'Technic', 'url' => '/onderdelen?group=technic', 'color' => '#5f6670']));
    }

    public function test_items_without_source_have_no_children(): void
    {
        $this->get(route('catalog.parts'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('navigation.1.id', 'minifigs')
                ->missing('navigation.1.children'));
    }

    /**
     * @param  array<string, mixed>  $productAttributes
     */
    private function categoryWithProduct(string $name, array $productAttributes): PartCategory
    {
        $category = PartCategory::factory()->create(['name' => $name]);
        $part = Part::factory()->create(['part_category_id' => $category->id]);

        Product::factory()->create([
            'productable_type' => $part->getMorphClass(),
            'productable_id' => $part->id,
            ...$productAttributes,
        ]);

        return $category;
    }
}
