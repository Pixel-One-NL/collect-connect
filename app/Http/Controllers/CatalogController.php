<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Catalog\CatalogFilters;
use App\Domain\Catalog\Queries\CatalogListingQuery;
use App\Domain\Catalog\Queries\ColorMatchQuery;
use App\Domain\Catalog\SearchTerms;
use App\Domain\Minifig\Queries\MinifigThemeQuery;
use App\Http\Resources\Product\ProductResource;
use App\Models\Color;
use App\Models\PartCategory;
use App\Models\PartCategoryGroup;
use App\Models\Product;
use App\Models\Set;
use App\Models\Theme;
use App\Support\Seo;
use App\Support\StructuredData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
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
            $colors = $this->matchingColors($term);

            if ($colors !== []) {
                return redirect()->route('catalog.parts', ['colors' => $colors]);
            }
        }

        if ($this->isUnmatchedSetNumber($request, $term)) {
            return redirect()->route('sets.index', ['q' => $term]);
        }

        return $this->listing($request, type: 'search');
    }

    /**
     * The colour with exactly this name, all colours it describes ("grijs"), or
     * else the shortest name containing it.
     *
     * @return list<int>
     */
    private function matchingColors(string $term): array
    {
        $terms = SearchTerms::parse($term);
        $colors = new ColorMatchQuery;
        $described = array_map($colors->wholeWordIds(...), $terms);

        $ids = $colors->exactIds($terms)
            ?: array_values(array_intersect(...$described));

        // Only colours we sell; the list of all known colours is far longer.
        if (count($ids) > 1) {
            $sold = Product::query()->purchasable()->whereIn('color_id', $ids)->distinct()->pluck('color_id');
            $ids = $sold->isNotEmpty() ? array_values($sold->map(fn (mixed $id): int => (int) $id)->all()) : $ids;
        }

        if ($ids !== []) {
            return $ids;
        }

        $color = Color::query()
            ->whereRaw("name like ? escape '!'", ['%'.CatalogListingQuery::escapeLike($term).'%'])
            ->orderByRaw('length(name)')
            ->first();

        return $color !== null ? [$color->id] : [];
    }

    /**
     * Whether the term is the number of a set ("75192" or "75192-1") and no product matches it.
     */
    private function isUnmatchedSetNumber(Request $request, string $term): bool
    {
        if (preg_match('/^\d{3,7}(-\d+)?$/', $term) !== 1 || $request->query('mode') === 'naam') {
            return false;
        }

        $filters = CatalogFilters::fromRequest($request, 'search');

        return $filters->activeCount() === 0
            && Set::query()->withContents()->where(fn ($set) => $set->where('set_num', $term)->orWhere('set_num', 'like', "{$term}-%"))->exists()
            && (new CatalogListingQuery($filters))->listing()->doesntExist();
    }

    protected function listing(Request $request, string $type): Response
    {
        $filters = CatalogFilters::fromRequest($request, $type);
        $catalog = new CatalogListingQuery($filters);
        $products = $catalog->listing()->paginate(self::PER_PAGE)->withQueryString();

        $title = $this->title($filters);

        $this->describe($filters, $products, $title);

        return Inertia::render('shop/catalog', [
            'title' => $title,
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

    /**
     * One category, colour, group or theme has its own indexable URL. Any other combination of filters, a
     * different order and search results are not indexed and refer to the page without them.
     *
     * @param  LengthAwarePaginator<int, Product>  $products
     */
    private function describe(CatalogFilters $filters, LengthAwarePaginator $products, string $title): void
    {
        [$route, $label] = match ($filters->type) {
            'minifig' => ['catalog.minifigs', 'Minifiguren'],
            'new' => ['catalog.new', 'Nieuw binnen'],
            'search' => ['catalog.search', 'Zoeken'],
            default => ['catalog.parts', 'Onderdelen'],
        };

        $color = $filters->type === 'part' && count($filters->colors) === 1
            ? Color::query()->whereKey($filters->colors[0])->value('name')
            : null;

        $landing = match (true) {
            $filters->activeCount() !== 1 => [],
            $filters->type === 'minifig' && $filters->themes !== [] && $title !== $label => ['theme_id' => $filters->themes[0]],
            $filters->type !== 'part' => [],
            $color !== null => ['color_id' => $filters->colors[0]],
            $title === $label => [],
            $filters->group !== null => ['group' => $filters->group],
            $filters->categories !== [] => ['category_id' => $filters->categories[0]],
            default => [],
        };

        $clean = $filters->activeCount() === count($landing)
            && $filters->query === ''
            && $filters->sort === array_key_first(CatalogFilters::sortsFor($filters->type));
        $page = $clean ? $products->currentPage() : 1;
        $name = $color === null ? $title : "{$title} in {$color}";
        $path = route($route, $landing, absolute: false);

        app(Seo::class)->page(
            title: match (true) {
                $filters->type === 'search' => $name,
                $landing === [] && $filters->type === 'part' => 'Losse LEGO® onderdelen',
                $landing === [] && $filters->type === 'minifig' => 'LEGO® minifiguren',
                $filters->type === 'minifig' => "LEGO® {$name} minifiguren",
                $filters->type === 'new' => 'Nieuw binnen: LEGO® onderdelen en minifiguren',
                default => "LEGO® {$name}",
            }.($page > 1 ? " – pagina {$page}" : ''),
            description: match (true) {
                $filters->type === 'search' => null,
                $filters->type === 'new' => 'LEGO® onderdelen en minifiguren die de afgelopen '.CatalogFilters::NEW_DAYS.' dagen zijn binnengekomen, per stuk te bestellen.',
                $filters->type === 'minifig' && $landing === [] => 'Complete LEGO® minifiguren voor je collectie. Filter op thema, jaar en prijs en bestel direct uit voorraad.',
                $filters->type === 'minifig' => "LEGO® minifiguren uit het thema {$name}. Bekijk voorraad en prijzen en bestel ze per stuk.",
                $landing === [] => 'Losse LEGO® onderdelen per stuk. Filter op categorie, kleur en voorraad en bestel precies wat je mist.',
                default => "LEGO® {$name} los te koop per stuk: {$products->total()} artikelen op voorraad. Filter op kleur, prijs en aantal en bestel precies wat je mist.",
            },
            path: $page > 1 ? route($route, [...$landing, 'page' => $page], absolute: false) : $path,
            index: $clean && $filters->type !== 'search' && $products->isNotEmpty(),
        )->schema(StructuredData::breadcrumbs([
            $label => route($route, absolute: false),
            ...$this->groupCrumb($landing),
            ...($landing === [] ? [] : [$name => $path]),
        ]));
    }

    /**
     * The group above a category's own page.
     *
     * @param  array<string, int|string>  $landing
     * @return array<string, string>
     */
    private function groupCrumb(array $landing): array
    {
        $group = isset($landing['category_id'])
            ? PartCategory::query()->with('group')->find($landing['category_id'])?->group
            : null;

        return $group === null ? [] : [$group->name => $group->url()];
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
     * @return array<int, array{id: int, name: string, slug: string, color: string|null, category_ids: array<int, int>}>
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
                'color' => $group->color,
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
