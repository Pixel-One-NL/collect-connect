export type CatalogType = 'part' | 'minifig' | 'search' | 'new';

export type CategoryFacet = { id: number; name: string; group_id: number | null; count: number };
export type ColorFacet = { id: number; name: string; hex: string; is_transparent: boolean; count: number };
export type ThemeOption = { id: number; name: string; parent_id: number | null };
export type CategoryGroup = { id: number; name: string; slug: string; color: string | null; category_ids: number[] };

export type CatalogFilterOptions = {
    groups: CategoryGroup[];
    categories: CategoryFacet[];
    colors: ColorFacet[];
    themes: ThemeOption[];
    priceRange: { min: number; max: number };
    minStockOption: number;
};

export type ActiveFilters = {
    categories: number[];
    colors: number[];
    themes: number[];
    group: string | null;
    in_stock: boolean;
    min_stock: boolean;
    price_min: number | null;
    price_max: number | null;
    year_from: number | null;
    year_to: number | null;
    sort: string;
    q: string;
    /** What a search looks in: part number ("nummer"), name ("naam") or both. */
    mode: string | null;
    count: number;
};

export type FilterProps = {
    options: CatalogFilterOptions;
    active: ActiveFilters;
    onChange: (changes: Partial<ActiveFilters>) => void;
};

/** The chosen group, or the one that holds every ticked category. */
export function currentGroup(options: CatalogFilterOptions, active: ActiveFilters): CategoryGroup | undefined {
    return options.groups.find((group) =>
        active.group ? group.slug === active.group : active.categories.length > 0 && active.categories.every((id) => group.category_ids.includes(id)),
    );
}

export type SortOption = { value: string; label: string };

/** Query string for a filter state (page is dropped so filtering restarts at page 1). */
export function toQuery(active: ActiveFilters): Record<string, string | number | number[]> {
    const query: Record<string, string | number | number[]> = {};

    if (active.categories.length) query.categories = active.categories;
    if (active.colors.length) query.colors = active.colors;
    if (active.themes.length) query.themes = active.themes;
    if (active.group) query.group = active.group;
    if (!active.in_stock) query.in_stock = 0;
    if (active.min_stock) query.min_stock = 1;
    if (active.price_min !== null) query.price_min = (active.price_min / 100).toFixed(2);
    if (active.price_max !== null) query.price_max = (active.price_max / 100).toFixed(2);
    if (active.year_from !== null) query.year_from = active.year_from;
    if (active.year_to !== null) query.year_to = active.year_to;
    if (active.sort) query.sort = active.sort;
    if (active.q) query.q = active.q;
    if (active.mode) query.mode = active.mode;

    return query;
}

export const YEAR_RANGES: { label: string; from: number; to: number | null }[] = [
    { label: '1978–1989', from: 1978, to: 1989 },
    { label: '1990–1999', from: 1990, to: 1999 },
    { label: '2000–2009', from: 2000, to: 2009 },
    { label: '2010–2019', from: 2010, to: 2019 },
    { label: '2020–nu', from: 2020, to: null },
];
