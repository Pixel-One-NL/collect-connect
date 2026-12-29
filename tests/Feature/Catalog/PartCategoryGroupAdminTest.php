<?php

declare(strict_types=1);

namespace Tests\Feature\Catalog;

use App\Filament\Resources\PartCategoryGroups\Pages\CreatePartCategoryGroup;
use App\Filament\Resources\PartCategoryGroups\Pages\EditPartCategoryGroup;
use App\Filament\Resources\PartCategoryGroups\Pages\ListPartCategoryGroups;
use App\Filament\Resources\PartCategoryGroups\RelationManagers\CategoriesRelationManager;
use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Models\User;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class PartCategoryGroupAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);
    }

    public function test_admin_can_create_a_group_with_a_generated_slug(): void
    {
        Livewire::test(CreatePartCategoryGroup::class)
            ->fillForm(['name' => 'Details & speciaal', 'sort_order' => 2])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas(PartCategoryGroup::class, ['name' => 'Details & speciaal', 'slug' => 'details-speciaal', 'sort_order' => 2]);
    }

    public function test_group_colour_must_be_a_hex_colour(): void
    {
        $group = PartCategoryGroup::factory()->create(['color' => null]);

        Livewire::test(EditPartCategoryGroup::class, ['record' => $group->id])
            ->fillForm(['color' => 'rood'])
            ->call('save')
            ->assertHasFormErrors(['color'])
            ->fillForm(['color' => '#c4281c'])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertSame('#c4281c', $group->fresh()->color);
    }

    public function test_admin_can_set_the_place_of_a_category_in_the_menu(): void
    {
        $group = PartCategoryGroup::factory()->create();
        $category = PartCategory::factory()->create(['part_category_group_id' => $group->id]);

        Livewire::test(CategoriesRelationManager::class, ['ownerRecord' => $group, 'pageClass' => EditPartCategoryGroup::class])
            ->call('updateTableColumnState', 'menu_order', (string) $category->id, '3')
            ->assertHasNoErrors();

        $this->assertSame(3, (int) $category->fresh()->menu_order);
    }

    public function test_slug_must_be_unique(): void
    {
        PartCategoryGroup::factory()->create(['slug' => 'technic']);

        Livewire::test(CreatePartCategoryGroup::class)
            ->fillForm(['name' => 'Technic', 'slug' => 'technic', 'sort_order' => 0])
            ->call('create')
            ->assertHasFormErrors(['slug' => 'unique']);
    }

    public function test_admin_can_assign_categories_to_a_group(): void
    {
        $group = PartCategoryGroup::factory()->create();
        $category = PartCategory::factory()->create();

        Livewire::test(ListPartCategoryGroups::class)->assertCanSeeTableRecords([$group]);

        Livewire::test(CategoriesRelationManager::class, ['ownerRecord' => $group, 'pageClass' => EditPartCategoryGroup::class])
            ->callAction(TestAction::make('associate')->table(), ['recordId' => [$category->id]])
            ->assertHasNoErrors();

        $this->assertSame($group->id, $category->fresh()->part_category_group_id);
    }
}
