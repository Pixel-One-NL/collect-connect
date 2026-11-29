<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Catalog\CatalogFilters;
use App\Domain\Catalog\Queries\CatalogListingQuery;
use App\Domain\Minifig\Queries\MinifigThemeQuery;
use App\Http\Resources\Product\ProductResource;
use App\Models\Color;
use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Models\Theme;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public const PER_PAGE = 48;

    public function parts(Request $request): Response
    {
        return $this->listing($request, type: 'part');
    }

    public function minifigs(Request $request): Response
    {
        return $this->listing($request, type: 'minifig');
    }

    /**
     * "Nieuw binnen": products added in the last CatalogFilters::NEW_DAYS days.
     */
    public function newArrivals(Request $request): Response
    {
        return $this->listing($request, type: 'new');
    }

    /**
     * Site search. The home hero's search modes route "kleur" to the colour's
     * parts and "set" to the set finder; "nummer" and "naam" narrow the match.
     */
    public function search(Request $request): Response|RedirectResponse
    {
        $term = trim((string) $request->query('q', ''));

        if ($term !== '' && $request->query('mode') === 'set') {
            return redirect()->route('sets.index', ['q' => $term]);
        }

        if ($term !== '' && $request->query('mode') === 'kleur') {
            $color = Color::query()->whereRaw("name like ? escape '!'", ['%'.CatalogListingQuery::escapeLike($term).'%'])->orderByRaw('length(name)')->first();

            if ($color !== null) {
                return redirect()->route('catalog.parts', ['colors' => [$color->id]]);
            }
        }

        return $this->listing($request, type: 'search');
    }

    protected function listing(Request $request, string $type): Response
    {
        $filters = CatalogFilters::fromRequest($request, $type);
        $catalog = new CatalogListingQuery($filters);
        $products = $catalog->listing()->paginate(self::PER_PAGE)->withQueryString();

        return Inertia::render('shop/catalog', [
            'title' => $this->title($filters),
            'type' => $type,
            'query' => $type === 'search' ? $filters->query : null,
            'total' => $products->total(),
            'sorts' => collect(CatalogFilters::sortsFor($type))
                ->map(fn (string $label, string $value): array => ['value' => $value, 'label' => $label])
                ->values(),
            'filters' => fn (): array => [
                'groups' => $type === 'minifig' ? [] : $this->groups(),
                'categories' => $type === 'minifig' ? [] : $this->categories($catalog->categoryCounts(), $filters),
                'colors' => $type === 'minifig' ? [] : $this->colors($catalog->colorCounts(), $filters),
                'themes' => $type === 'minifig' ? MinifigThemeQuery::available() : [],
                'priceRange' => $catalog->priceRange(),
                'minStockOption' => CatalogFilters::MIN_STOCK_OPTION,
            ],
            'active' => [...$filters->toArray(), 'count' => $filters->activeCount()],
            'products' => Inertia::scroll(ProductResource::collection($products)),
        ]);
    }

    private function title(CatalogFilters $filters): string
    {
        if ($filters->type === 'search') {
            return $filters->query !== '' ? "Zoekresultaten voor “{$filters->query}”" : 'Zoeken';
        }

        if ($filters->type === 'new') {
            return 'Nieuw binnen';
        }

        if ($filters->type === 'minifig') {
            return count($filters->themes) === 1
                ? (Theme::query()->where('rebrickable_id', $filters->themes[0])->value('name') ?? 'Minifiguren')
                : 'Minifiguren';
        }

        if ($filters->group !== null) {
            return PartCategoryGroup::query()->where('slug', $filters->group)->value('name') ?? 'Onderdelen';
        }

        return count($filters->categories) === 1
            ? (PartCategory::query()->whereKey($filters->categories[0])->value('name') ?? 'Onderdelen')
            : 'Onderdelen';
    }

    /**
     * @return array<int, array{id: int, name: string, slug: string, category_ids: array<int, int>}>
     */
    private function groups(): array
    {
        return PartCategoryGroup::query()
            ->with('categories:id,part_category_group_id')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (PartCategoryGroup $group): array => [
                'id' => $group->id,
                'name' => $group->name,
                'slug' => $group->slug,
                'category_ids' => $group->categories->pluck('id')->map(fn (mixed $id): int => (int) $id)->values()->all(),
            ])
            ->values()
            ->all();
    }

    /**
     * Categories with products for the current filters, plus any the shopper selected.
     *
     * @param  array<int, int>  $counts
     * @return array<int, array{id: int, name: string, group_id: int|null, count: int}>
     */
    private function categories(array $counts, CatalogFilters $filters): array
    {
        return PartCategory::query()
            ->whereIn('id', [...array_keys($counts), ...$filters->categories])
            ->orderBy('name')
            ->get(['id', 'name', 'part_category_group_id'])
            ->map(fn (PartCategory $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'group_id' => $category->part_category_group_id,
                'count' => $counts[$category->id] ?? 0,
            ])
            ->values()
            ->all();
    }

    /**
     * Colours with products for the current filters (search lists every colour).
     *
     * @param  array<int, int>  $counts
     * @return array<int, array{id: int, name: string, hex: string, is_transparent: bool, count: int}>
     */
    private function colors(array $counts, CatalogFilters $filters): array
    {
        return Color::query()
            ->when($filters->type !== 'search', fn ($query) => $query->whereIn('id', [...array_keys($counts), ...$filters->colors]))
            ->where(fn ($query) => $query->whereNull('bricklink_color_id')->orWhere('bricklink_color_id', '!=', '0'))
            ->orderBy('name')
            ->get(['id', 'name', 'hex', 'is_transparent'])
            ->map(fn (Color $color): array => [
                'id' => $color->id,
                'name' => $color->name,
                'hex' => $color->hex,
                'is_transparent' => (bool) $color->is_transparent,
                'count' => $counts[$color->id] ?? 0,
            ])
            ->values()
            ->all();
    }
}
