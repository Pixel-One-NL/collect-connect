<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Services\NavigationMenu;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;

/**
 * Starting layout of the parts menu, safe to run in every environment and more
 * than once: existing groups and categories that already have a group are left alone.
 */
class PartCategoryGroupSeeder extends Seeder
{
    /**
     * Rebrickable category ids per group. The `menu` ids are listed in the menu, in this
     * order; the `more` ids are only found on the group's page.
     *
     * @var list<array{name: string, slug: string, color: string|null, menu: list<int>, more: list<int>}>
     */
    private const GROUPS = [
        ['name' => 'Stenen', 'slug' => 'stenen', 'color' => '#c4281c', 'menu' => [11, 3, 37, 20, 5], 'more' => [6]],
        ['name' => 'Platen', 'slug' => 'platen', 'color' => '#2b4db5', 'menu' => [14, 9, 21, 49], 'more' => [1]],
        ['name' => 'Tegels', 'slug' => 'tegels', 'color' => '#0e9aa0', 'menu' => [19, 67, 15], 'more' => []],
        ['name' => 'Technic', 'slug' => 'technic', 'color' => '#5f6670', 'menu' => [53, 46, 51, 12, 52], 'more' => [40, 55, 8, 54, 26, 25, 22, 45, 44]],
        ['name' => 'Minifig-onderdelen', 'slug' => 'minifig-onderdelen', 'color' => '#f2b700', 'menu' => [59, 60, 61, 65, 27], 'more' => [13, 70, 71, 72, 73, 62, 63, 64]],
        ['name' => 'Gebouwen & constructie', 'slug' => 'gebouwen-constructie', 'color' => '#e07a10', 'menu' => [16, 23, 32, 18], 'more' => [34]],
        ['name' => 'Voertuigen', 'slug' => 'voertuigen', 'color' => '#7a3fa0', 'menu' => [29, 47, 36, 35], 'more' => []],
        ['name' => 'Dieren & natuur', 'slug' => 'dieren-natuur', 'color' => '#3e9b46', 'menu' => [76, 28, 75, 33], 'more' => [74]],
        ['name' => 'Details & overig', 'slug' => 'details-overig', 'color' => null, 'menu' => [58, 7, 38, 69], 'more' => [24, 30, 31, 39, 41, 56, 68, 77]],
    ];

    public function run(): void
    {
        foreach (self::GROUPS as $index => $definition) {
            $group = PartCategoryGroup::query()->firstOrCreate(
                ['slug' => $definition['slug']],
                ['name' => $definition['name'], 'color' => $definition['color'], 'sort_order' => $index + 1],
            );

            foreach ([...$definition['menu'], ...$definition['more']] as $rebrickableId) {
                $position = array_search($rebrickableId, $definition['menu'], true);

                PartCategory::query()
                    ->where('rebrickable_id', (string) $rebrickableId)
                    ->whereNull('part_category_group_id')
                    ->update([
                        'part_category_group_id' => $group->id,
                        'menu_order' => $position === false ? null : $position + 1,
                    ]);
            }
        }

        Cache::forget(NavigationMenu::CACHE_KEY);
    }
}
