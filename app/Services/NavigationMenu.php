<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Part;
use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

/**
 * Builds the storefront navigation tree from `config('navigation.menu')`,
 * expanding items with a `source` into children generated from the catalog.
 *
 * @phpstan-type MenuItem array{id: string, label: string, href?: ?string, count?: int, children?: array<int, array<string, mixed>>}
 */
class NavigationMenu
{
    public const CACHE_KEY = 'navigation.menu.grouped';

    /** Categories shown for a group without picked categories. */
    private const GROUP_SIZE = 5;

    /**
     * @return array<int, MenuItem>
     */
    public function items(): array
    {
        /** @var array<int, array{id: string, label: string, href?: ?string, source?: string}> $menu */
        $menu = config('navigation.menu', []);

        return Cache::remember(self::CACHE_KEY, now()->addMinutes(10), fn (): array => array_map(
            fn (array $item): array => $this->expand($item),
            $menu,
        ));
    }

    /**
     * @param  array{id: string, label: string, href?: ?string, source?: string}  $item
     * @return MenuItem
     */
    protected function expand(array $item): array
    {
        $source = $item['source'] ?? null;
        unset($item['source']);

        if ($source === 'part_categories') {
            $item['children'] = $this->partCategories();
            $item['count'] = Product::query()->purchasable()->whereMorphedTo('productable', Part::class)->count();
        }

        return $item;
    }

    /**
     * Part categories that currently have purchasable products: per group once groups
     * exist, otherwise as one alphabetical list.
     *
     * @return array<int, array<string, mixed>>
     */
    protected function partCategories(): array
    {
        $categories = PartCategory::query()
            ->whereHas('parts.products', function (Builder $product): void {
                /** @var Builder<Product> $product */
                $product->purchasable();
            })
            ->orderBy('name')
            ->get(['id', 'name', 'part_category_group_id', 'menu_order']);

        $groups = PartCategoryGroup::query()->orderBy('sort_order')->orderBy('name')->get();

        if ($groups->isEmpty()) {
            return $categories->map($this->categoryItem(...))->all();
        }

        return $groups
            ->map(fn (PartCategoryGroup $group): array => [
                'id' => "parts-group-{$group->id}",
                'label' => $group->name,
                'href' => $group->url(),
                'color' => $group->color,
                'children' => $this->groupItems($categories->where('part_category_group_id', $group->id)),
            ])
            ->filter(fn (array $group): bool => $group['children'] !== [])
            ->values()
            ->all();
    }

    /**
     * The categories picked for the menu, or the first few when none are picked.
     *
     * @param  Collection<int, PartCategory>  $categories
     * @return array<int, array{id: string, label: string, href: string}>
     */
    protected function groupItems(Collection $categories): array
    {
        $picked = $categories->whereNotNull('menu_order')->sortBy('menu_order');

        return ($picked->isEmpty() ? $categories->take(self::GROUP_SIZE) : $picked)
            ->map($this->categoryItem(...))
            ->values()
            ->all();
    }

    /**
     * @return array{id: string, label: string, href: string}
     */
    protected function categoryItem(PartCategory $category): array
    {
        return [
            'id' => "parts-category-{$category->id}",
            'label' => $category->name,
            'href' => route('catalog.parts', ['category_id' => $category->id], absolute: false),
        ];
    }
}
