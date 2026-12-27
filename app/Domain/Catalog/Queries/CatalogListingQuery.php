<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Queries;

use App\Domain\Catalog\CatalogFilters;
use App\Domain\Catalog\SearchTerm;
use App\Domain\Catalog\SearchTerms;
use App\Domain\Minifig\Queries\MinifigThemeQuery;
use App\Domain\Product\Queries\ProductListingQuery;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\PartCategoryGroup;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;

/**
 * Builds the product listing for the catalog pages (parts, minifigs, search)
 * from {@see CatalogFilters}, plus facet counts for the filter sidebar.
 */
final class CatalogListingQuery
{
    /** The name with punctuation as spaces and a space at both ends, so `% word %` matches whole words. */
    private const NAME_WORDS = "concat(' ', replace(replace(replace(replace(replace(replace(replace(replace(name, ',', ' '), '/', ' '), '-', ' '), '(', ' '), ')', ' '), '[', ' '), ']', ' '), '°', ' '), ' ')";

    /** @var list<SearchTerm> */
    private readonly array $terms;

    private readonly ColorMatchQuery $colors;

    public function __construct(private readonly CatalogFilters $filters)
    {
        $this->terms = SearchTerms::parse($filters->query);
        $this->colors = new ColorMatchQuery;
    }

    /**
     * The filtered and sorted listing.
     *
     * @return Builder<Product>
     */
    public function listing(): Builder
    {
        $type = in_array($this->filters->type, ['search', 'new'], true) ? 'part' : $this->filters->type;

        return $this->sort($this->filtered()->with(ProductListingQuery::forType($type)));
    }

    /**
     * Product counts per part category, ignoring the category filter itself.
     *
     * @return array<int, int>
     */
    public function categoryCounts(): array
    {
        return $this->filtered(except: 'categories')
            ->reorder()
            ->join('parts', 'parts.id', '=', 'products.productable_id')
            ->where('products.productable_type', (new Part)->getMorphClass())
            ->groupBy('parts.part_category_id')
            ->pipe(self::aggregate(...))
            ->selectRaw('parts.part_category_id as id, count(*) as aggregate')
            ->pluck('aggregate', 'id')
            ->map(fn (mixed $count): int => (int) $count)
            ->all();
    }

    /**
     * Product counts per colour, ignoring the colour filter itself.
     *
     * @return array<int, int>
     */
    public function colorCounts(): array
    {
        return $this->filtered(except: 'colors')
            ->reorder()
            ->groupBy('products.color_id')
            ->pipe(self::aggregate(...))
            ->selectRaw('products.color_id as id, count(*) as aggregate')
            ->pluck('aggregate', 'id')
            ->map(fn (mixed $count): int => (int) $count)
            ->all();
    }

    /**
     * Lowest and highest price (cents) in this listing without the price filter.
     *
     * @return array{min: int, max: int}
     */
    public function priceRange(): array
    {
        $range = self::aggregate($this->filtered(except: 'price')->reorder())->selectRaw('min(products.price) as min, max(products.price) as max')->first();

        return ['min' => (int) ($range->min ?? 0), 'max' => (int) ($range->max ?? 0)];
    }

    /**
     * Base query for counts and ranges. The listing selects `products.*`; that column
     * list must go, or MySQL (sql_mode=only_full_group_by) rejects the aggregate.
     *
     * @param  Builder<Product>  $query
     */
    private static function aggregate(Builder $query): QueryBuilder
    {
        return $query->toBase()->select([]);
    }

    /**
     * @return Builder<Product>
     */
    private function filtered(?string $except = null): Builder
    {
        $filters = $this->filters;
        $query = Product::query()->select('products.*');

        if ($filters->type === 'part' || $filters->type === 'minifig') {
            $morph = $filters->type === 'minifig' ? new Minifig : new Part;
            $query->where('products.productable_type', $morph->getMorphClass());
        }

        $filters->inStock
            ? $query->purchasable()
            : $query->where('products.is_active', true);

        if ($filters->type === 'new') {
            $query->where('products.created_at', '>=', now()->subDays(CatalogFilters::NEW_DAYS));
        }

        if ($filters->minStock !== null) {
            $query->where('products.stock', '>=', $filters->minStock);
        }

        if ($except !== 'colors' && $filters->colors !== []) {
            $query->whereIn('products.color_id', $filters->colors);
        }

        $categoryIds = $this->categoryIds($except);
        if ($categoryIds !== null) {
            $query->whereHasMorph('productable', [Part::class], fn (Builder $part) => $part->whereIn('part_category_id', $categoryIds));
        }

        if ($filters->themes !== []) {
            $themeIds = collect($filters->themes)->flatMap(fn (int $id): array => MinifigThemeQuery::withDescendants($id))->unique()->values()->all();
            $query->whereHasMorph('productable', [Minifig::class], fn (Builder $minifig) => $minifig
                ->whereHas('inventories.set', fn (Builder $set) => $set->whereIn('theme_id', $themeIds)));
        }

        if ($except !== 'price') {
            $query
                ->when($filters->priceMin !== null, fn (Builder $builder) => $builder->where('products.price', '>=', $filters->priceMin))
                ->when($filters->priceMax !== null, fn (Builder $builder) => $builder->where('products.price', '<=', $filters->priceMax));
        }

        if ($filters->type === 'minifig') {
            $query
                // First appeared on or after `yearFrom`: it is in a set, and in no older one.
                ->when($filters->yearFrom !== null, fn (Builder $builder) => $builder->whereHasMorph('productable', [Minifig::class], fn (Builder $minifig) => $minifig
                    ->whereHas('inventories.set')
                    ->whereDoesntHave('inventories.set', fn (Builder $set) => $set->where('year', '<', $filters->yearFrom))))
                // First appeared on or before `yearTo`: it is in at least one set that old.
                ->when($filters->yearTo !== null, fn (Builder $builder) => $builder->whereHasMorph('productable', [Minifig::class], fn (Builder $minifig) => $minifig
                    ->whereHas('inventories.set', fn (Builder $set) => $set->where('year', '<=', $filters->yearTo))));
        }

        if ($filters->query !== '') {
            $elements = $filters->match === 'name' ? null : ElementMatchQuery::find($filters->query);

            // An exact element ID is the strictest match: that part in that color only.
            if ($elements !== null && $elements->isNotEmpty()) {
                return ElementMatchQuery::constrain($query, $elements);
            }

            $query->whereHasMorph('productable', [Part::class, Minifig::class], fn (Builder $productable, string $type) => $filters->match === 'number'
                ? self::wherePartNumber($productable, $type, $filters->query, self::escapeLike($filters->query).'%')
                : $this->whereTerms($productable, $type));
        }

        return $query;
    }

    /**
     * Category ids to filter on: explicit categories, narrowed (or set) by a group.
     *
     * @return array<int, int>|null Null when no category filter applies.
     */
    private function categoryIds(?string $except): ?array
    {
        if ($except === 'categories') {
            return $this->filters->group !== null ? $this->groupCategoryIds() : null;
        }

        $ids = $this->filters->categories;

        if ($this->filters->group !== null) {
            $groupIds = $this->groupCategoryIds();
            $ids = $ids === [] ? $groupIds : array_values(array_intersect($ids, $groupIds));
            $ids = $ids === [] ? [0] : $ids;
        }

        return $ids === [] ? null : $ids;
    }

    /**
     * @return array<int, int>
     */
    private function groupCategoryIds(): array
    {
        return PartCategoryGroup::query()
            ->where('slug', $this->filters->group)
            ->first()
            ?->categories()
            ->pluck('id')
            ->map(fn (mixed $id): int => (int) $id)
            ->values()
            ->all() ?? [0];
    }

    /**
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    private function sort(Builder $query): Builder
    {
        return match ($this->filters->sort) {
            'newest' => $query->orderByDesc('products.created_at')->orderByDesc('products.id'),
            'price_asc' => $query->orderBy('products.price')->orderByDesc('products.stock'),
            'price_desc' => $query->orderByDesc('products.price')->orderByDesc('products.stock'),
            'number' => $query->orderBy($this->productableColumn('bricklink_id'))->orderBy('products.id'),
            'name' => $query->orderBy($this->productableColumn('name'))->orderBy('products.id'),
            'year_desc' => $query->orderByDesc($this->minifigYear())->orderByDesc('products.stock'),
            'relevance' => $this->orderByRelevance($query)->orderByDesc('products.stock')->orderBy('products.id'),
            default => $query->orderByDesc('products.stock')->orderBy('products.id'),
        };
    }

    /**
     * The exact part number first, then products in exactly the searched colour,
     * then in a colour containing it.
     *
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    private function orderByRelevance(Builder $query): Builder
    {
        $numbers = array_values(array_map(
            fn (SearchTerm $term): string => $term->word,
            array_filter($this->terms, fn (SearchTerm $term): bool => $term->isNumber()),
        ));

        if ($numbers !== []) {
            $parts = Part::query()->whereIn('bricklink_id', $numbers)->orWhereIn('rebrickable_id', $numbers)->pluck('id')->all();
            $this->orderByMatch($query->orderByRaw('products.productable_type = ? desc', [(new Part)->getMorphClass()]), 'products.productable_id', $parts);
        }

        $colors = array_values(array_filter(array_map($this->colors->wholeWordIds(...), $this->terms)));

        if ($colors !== []) {
            $this->orderByMatch($query, 'products.color_id', $this->colors->exactIds($this->terms));
            // Colours with every searched colour word: "Dark Red" before "Red" for "dark red".
            $this->orderByMatch($query, 'products.color_id', array_values(array_intersect(...$colors)));
        }

        return $query;
    }

    /**
     * @param  Builder<Product>  $query
     * @param  'products.productable_id'|'products.color_id'  $column
     * @param  array<int, int>  $ids
     */
    private function orderByMatch(Builder $query, string $column, array $ids): void
    {
        if ($ids !== []) {
            $query->orderByRaw($column.' in ('.implode(', ', array_fill(0, count($ids), '?')).') desc', array_values($ids));
        }
    }

    /**
     * Subquery selecting a column of the product's part or minifig. Listings that
     * mix both (search, new arrivals) take the column from whichever it is.
     */
    private function productableColumn(string $column): QueryBuilder
    {
        $from = fn (string $table, string $morph): QueryBuilder => DB::table($table)
            ->select("{$table}.{$column}")
            ->whereColumn("{$table}.id", 'products.productable_id')
            ->where('products.productable_type', $morph);

        $parts = $from('parts', (new Part)->getMorphClass());
        $minifigs = $from('minifigs', (new Minifig)->getMorphClass());

        return match ($this->filters->type) {
            'minifig' => $minifigs,
            'part' => $parts,
            // Only the branch matching the product's type returns a row.
            default => $parts->unionAll($minifigs),
        };
    }

    /**
     * Requires every searched word, each in the name, a number or the colour.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $productable
     * @return Builder<TModel>
     */
    private function whereTerms(Builder $productable, string $type): Builder
    {
        $isMinifig = $type === (new Minifig)->getMorphClass() || $type === Minifig::class;

        foreach ($this->terms as $term) {
            $productable->where(function (Builder $match) use ($term, $type, $isMinifig): void {
                $this->whereName($match, $term);

                // A minifig's own name does not say it is one.
                if ($isMinifig && in_array('minifig', $term->wholeWords(), true)) {
                    $match->orWhereRaw('1 = 1');
                }

                if ($this->filters->match === 'name') {
                    return;
                }

                $match->orWhereIn('products.color_id', $this->colors->ids($term));

                if ($term->isNumber()) {
                    self::wherePartNumber($match, $type, $term->word, '%'.self::escapeLike($term->word).'%', 'or');
                }
            });
        }

        return $productable;
    }

    /**
     * Sizes, translations and colours match whole words, so "1 x 1" skips "1 x 10"
     * and "red" skips "Lowered". Other words match anywhere, or when short at the
     * start of a word.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     */
    private function whereName(Builder $query, SearchTerm $term): void
    {
        $words = $term->wholeWords();

        if ($words === [] && ($this->colors->wholeWordIds($term) !== [] || preg_match('/^\d{1,3}$/', $term->word) === 1)) {
            $words = [$term->word];
        }

        if ($words === [] && mb_strlen($term->word) >= 4) {
            // "plates" also finds "Plate".
            self::whereLike($query, 'name', '%'.self::escapeLike((string) preg_replace('/(?<=[^s]{4})s$/u', '', $term->word)).'%', 'or');

            return;
        }

        if ($words === []) {
            self::whereNameWords($query, $term->word, ['% :word%']);

            return;
        }

        foreach ($words as $word) {
            self::whereNameWords($query, $word, $term->dimensions === [] ? ['% :word %', '% :words %'] : ['% :word %']);
        }
    }

    /**
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     * @param  list<string>  $patterns  LIKE patterns against NAME_WORDS, with `:word` for the word.
     */
    private static function whereNameWords(Builder $query, string $word, array $patterns): void
    {
        $words = self::escapeLike(str_replace(['/', '-'], ' ', $word));

        $query->orWhere(function (Builder $match) use ($words, $patterns): void {
            // Cheap check first: rewriting every name is what makes this slow.
            self::whereLike($match, 'name', '%'.strtok($words, ' ').'%');
            $match->where(function (Builder $whole) use ($words, $patterns): void {
                foreach ($patterns as $pattern) {
                    $whole->orWhereRaw(self::NAME_WORDS." like ? escape '!'", [str_replace(':word', $words, $pattern)]);
                }
            });
        });
    }

    /**
     * Matches any number a part is known by: its BrickLink number, its own or a
     * sibling's Rebrickable number (parts sharing the BrickLink number), or a
     * LEGO design ID.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $productable
     * @return Builder<TModel>
     */
    private static function wherePartNumber(Builder $productable, string $type, string $search, string $bricklinkPattern, string $boolean = 'and'): Builder
    {
        $term = self::escapeLike($search);

        return $productable->where(function (Builder $numbers) use ($type, $search, $term, $bricklinkPattern): void {
            self::whereLike($numbers, 'bricklink_id', $bricklinkPattern);
            self::whereLike($numbers, 'rebrickable_id', "{$term}%", 'or');

            if ($type === (new Part)->getMorphClass() || $type === Part::class) {
                $numbers
                    ->orWhereIn('bricklink_id', Part::query()
                        ->select('bricklink_id')
                        ->whereNotNull('bricklink_id')
                        ->whereRaw("rebrickable_id like ? escape '!'", ["{$term}%"]))
                    ->orWhereIn('bricklink_id', Part::query()
                        ->select('parts.bricklink_id')
                        ->join('elements', 'elements.part_id', '=', 'parts.id')
                        ->whereNotNull('parts.bricklink_id')
                        ->where('elements.design_id', $search));
            }
        }, boolean: $boolean);
    }

    /**
     * Escapes LIKE wildcards so `%` and `_` typed by a shopper match literally.
     */
    public static function escapeLike(string $value): string
    {
        return str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $value);
    }

    /**
     * LIKE with `!` as escape character (pair with escapeLike()); works the same on MySQL and SQLite.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     * @param  'name'|'bricklink_id'|'rebrickable_id'  $column
     * @return Builder<TModel>
     */
    private static function whereLike(Builder $query, string $column, string $pattern, string $boolean = 'and'): Builder
    {
        $sql = match ($column) {
            'name' => "name like ? escape '!'",
            'bricklink_id' => "bricklink_id like ? escape '!'",
            'rebrickable_id' => "rebrickable_id like ? escape '!'",
        };

        return $query->whereRaw($sql, [$pattern], $boolean);
    }

    /**
     * Subquery for the year a minifig first appeared: the oldest set it is in.
     */
    private function minifigYear(): QueryBuilder
    {
        return DB::table('inventory_minifigs')
            ->join('inventories', 'inventories.id', '=', 'inventory_minifigs.inventory_id')
            ->join('sets', 'sets.id', '=', 'inventories.set_id')
            ->whereColumn('inventory_minifigs.minifig_id', 'products.productable_id')
            ->selectRaw('min(sets.year)');
    }
}
