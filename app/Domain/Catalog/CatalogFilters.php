<?php

declare(strict_types=1);

namespace App\Domain\Catalog;

use Illuminate\Http\Request;

/**
 * Normalised catalog filters from the query string. Invalid values are
 * dropped rather than rejected, so shared or old links keep working.
 */
final readonly class CatalogFilters
{
    public const PART_SORTS = [
        'stock' => 'Meeste voorraad',
        'price_asc' => 'Prijs laag–hoog',
        'price_desc' => 'Prijs hoog–laag',
        'number' => 'Onderdeelnummer',
        'name' => 'Naam A–Z',
    ];

    public const MINIFIG_SORTS = [
        'popular' => 'Populair',
        'price_asc' => 'Prijs laag–hoog',
        'price_desc' => 'Prijs hoog–laag',
        'year_desc' => 'Jaar nieuw–oud',
        'name' => 'Naam A–Z',
    ];

    /** Search lists the best matches first. */
    public const SEARCH_SORTS = [
        'relevance' => 'Relevantie',
        ...self::PART_SORTS,
    ];

    /** "Nieuw binnen" lists the newest products first. */
    public const NEW_SORTS = [
        'newest' => 'Nieuwste eerst',
        ...self::PART_SORTS,
    ];

    /** How many days a product counts as "nieuw binnen". */
    public const NEW_DAYS = 30;

    public const MIN_STOCK_OPTION = 100;

    /**
     * @param  list<int>  $categories
     * @param  list<int>  $colors
     * @param  list<int>  $themes
     */
    public function __construct(
        public string $type,
        public array $categories = [],
        public array $colors = [],
        public array $themes = [],
        public ?string $group = null,
        public bool $inStock = true,
        public ?int $minStock = null,
        public ?int $priceMin = null,
        public ?int $priceMax = null,
        public ?int $yearFrom = null,
        public ?int $yearTo = null,
        public string $sort = 'stock',
        public string $query = '',
        public string $match = 'any',
    ) {}

    /**
     * @return non-empty-array<string, string>
     */
    public static function sortsFor(string $type): array
    {
        return match ($type) {
            'minifig' => self::MINIFIG_SORTS,
            'new' => self::NEW_SORTS,
            'search' => self::SEARCH_SORTS,
            default => self::PART_SORTS,
        };
    }

    public static function fromRequest(Request $request, string $type): self
    {
        $sorts = self::sortsFor($type);
        $sort = (string) $request->query('sort', '');

        return new self(
            type: $type,
            categories: self::ids($request, 'categories', legacy: 'category_id'),
            colors: self::ids($request, 'colors', legacy: 'color_id'),
            themes: self::ids($request, 'themes', legacy: 'theme_id'),
            group: is_string($request->query('group')) && $request->query('group') !== '' ? (string) $request->query('group') : null,
            inStock: ! in_array($request->query('in_stock'), ['0', 'false'], true),
            minStock: $request->boolean('min_stock') ? self::MIN_STOCK_OPTION : null,
            priceMin: self::cents($request->query('price_min')),
            priceMax: self::cents($request->query('price_max')),
            yearFrom: self::year($request->query('year_from')),
            yearTo: self::year($request->query('year_to')),
            sort: array_key_exists($sort, $sorts) ? $sort : array_key_first($sorts),
            query: trim((string) $request->query('q', '')),
            match: match ($request->query('mode')) {
                'nummer' => 'number',
                'naam' => 'name',
                default => 'any',
            },
        );
    }

    /**
     * Number of filters the shopper turned on (for the "Filters (n)" badge).
     */
    public function activeCount(): int
    {
        return count($this->categories) + count($this->colors) + count($this->themes)
            + ($this->group !== null ? 1 : 0)
            + ($this->inStock ? 0 : 1)
            + ($this->minStock !== null ? 1 : 0)
            + ($this->priceMin !== null || $this->priceMax !== null ? 1 : 0)
            + ($this->yearFrom !== null || $this->yearTo !== null ? 1 : 0);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'categories' => $this->categories,
            'colors' => $this->colors,
            'themes' => $this->themes,
            'group' => $this->group,
            'in_stock' => $this->inStock,
            'min_stock' => $this->minStock !== null,
            'price_min' => $this->priceMin,
            'price_max' => $this->priceMax,
            'year_from' => $this->yearFrom,
            'year_to' => $this->yearTo,
            'sort' => $this->sort,
            'q' => $this->query,
            'mode' => match ($this->match) {
                'number' => 'nummer',
                'name' => 'naam',
                default => null,
            },
            // Single-value keys kept for existing links and tests.
            'category_id' => $this->categories[0] ?? null,
            'color_id' => $this->colors[0] ?? null,
            'theme_id' => $this->themes[0] ?? null,
        ];
    }

    /**
     * @return list<int>
     */
    private static function ids(Request $request, string $key, string $legacy): array
    {
        $values = $request->query($key, []);
        $values = is_array($values) ? $values : explode(',', (string) $values);
        $values[] = $request->query($legacy);

        return array_values(array_unique(array_filter(
            array_map(fn (mixed $value): int => is_numeric($value) ? (int) $value : 0, $values),
            fn (int $id): bool => $id > 0,
        )));
    }

    /**
     * Euros from the query string (e.g. "0.05") to cents.
     */
    private static function cents(mixed $value): ?int
    {
        if (! is_numeric($value) || (float) $value < 0) {
            return null;
        }

        return (int) round((float) $value * 100);
    }

    private static function year(mixed $value): ?int
    {
        return is_numeric($value) && (int) $value >= 1949 && (int) $value <= 2100 ? (int) $value : null;
    }
}
