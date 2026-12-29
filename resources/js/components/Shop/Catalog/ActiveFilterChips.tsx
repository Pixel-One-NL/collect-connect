import type { ReactElement } from 'react';

import Button from '@/components/UI/Button';
import CategoryMark from '@/components/UI/CategoryMark';
import Chip from '@/components/UI/Chip';
import { SwatchDot } from '@/components/UI/Swatch';
import { formatCents } from '@/lib/format';

import type { ActiveFilters, CatalogFilterOptions } from './types';

/** The filters that are on, as removable chips, plus "Wis alles". */
export default function ActiveFilterChips({
    options,
    active,
    onChange,
    onClear,
}: {
    options: CatalogFilterOptions;
    active: ActiveFilters;
    onChange: (changes: Partial<ActiveFilters>) => void;
    onClear: () => void;
}) {
    const activeGroup = options.groups.find((group) => group.slug === active.group);
    const chips = [
        ...active.categories.map((id) => ({
            key: `category-${id}`,
            label: options.categories.find((category) => category.id === id)?.name ?? 'Categorie',
            remove: () => onChange({ categories: active.categories.filter((value) => value !== id) }),
        })),
        ...active.colors.map((id) => {
            const color = options.colors.find((item) => item.id === id);
            return {
                key: `color-${id}`,
                label: color?.name ?? 'Kleur',
                leading: color ? <SwatchDot color={color} /> : undefined,
                remove: () => onChange({ colors: active.colors.filter((value) => value !== id) }),
            };
        }),
        ...active.themes.map((id) => ({
            key: `theme-${id}`,
            label: options.themes.find((theme) => theme.id === id)?.name ?? 'Thema',
            remove: () => onChange({ themes: active.themes.filter((value) => value !== id) }),
        })),
        active.group && {
            key: 'group',
            label: activeGroup?.name ?? active.group,
            leading: <CategoryMark color={activeGroup?.color} />,
            remove: () => onChange({ group: null }),
        },
        !active.in_stock && { key: 'stock', label: 'Ook uitverkocht', remove: () => onChange({ in_stock: true }) },
        active.min_stock && { key: 'min', label: `Min. ${options.minStockOption} stuks`, remove: () => onChange({ min_stock: false }) },
        (active.price_min !== null || active.price_max !== null) && {
            key: 'price',
            label: `${formatCents(active.price_min ?? options.priceRange.min)} – ${formatCents(active.price_max ?? options.priceRange.max)}`,
            remove: () => onChange({ price_min: null, price_max: null }),
        },
        active.year_from !== null && {
            key: 'year',
            label: `${active.year_from}–${active.year_to ?? 'nu'}`,
            remove: () => onChange({ year_from: null, year_to: null }),
        },
    ].filter(Boolean) as { key: string; label: string; leading?: ReactElement; remove: () => void }[];

    if (!chips.length) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center gap-2" aria-label="Actieve filters">
            {chips.map((chip) => (
                <Chip key={chip.key} onRemove={chip.remove} leading={chip.leading} removeLabel={`filter ${chip.label} verwijderen`}>
                    {chip.label}
                </Chip>
            ))}
            <Button variant="link" size="sm" onClick={onClear}>
                Wis alles
            </Button>
        </div>
    );
}
