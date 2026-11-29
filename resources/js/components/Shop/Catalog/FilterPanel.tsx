import { useEffect, useMemo, useState, type ReactElement } from 'react';

import Accordion from '@/components/UI/Accordion';
import Checkbox from '@/components/UI/Checkbox';
import CheckboxGroup from '@/components/UI/CheckboxGroup';
import RadioGroup, { RadioItem } from '@/components/UI/RadioGroup';
import RangeSlider from '@/components/UI/Slider';
import { SwatchDot } from '@/components/UI/Swatch';
import Switch from '@/components/UI/Switch';
import Tooltip from '@/components/UI/Tooltip';
import { cn } from '@/lib/cn';
import { formatCents, formatNumber } from '@/lib/format';

import { YEAR_RANGES, type ActiveFilters, type CatalogFilterOptions, type CatalogType } from './types';

type Props = {
    type: CatalogType;
    options: CatalogFilterOptions;
    active: ActiveFilters;
    onChange: (changes: Partial<ActiveFilters>) => void;
};

const ids = (values: string[]) => values.map(Number);
const strings = (values: number[]) => values.map(String);

function CategoryFilter({ options, active, onChange }: Omit<Props, 'type'>) {
    const grouped = useMemo(() => {
        const sections = options.groups
            .map((group) => ({ key: group.slug, title: group.name, items: options.categories.filter((category) => category.group_id === group.id) }))
            .filter((section) => section.items.length);
        const rest = options.categories.filter((category) => !options.groups.some((group) => group.id === category.group_id));

        return rest.length ? [...sections, { key: 'overig', title: sections.length ? 'Overige' : 'Categorie', items: rest }] : sections;
    }, [options]);

    const list = (items: typeof options.categories) => (
        <CheckboxGroup value={strings(active.categories)} onValueChange={(values) => onChange({ categories: ids(values) })} aria-label="Categorie">
            {items.map((category) => (
                <Checkbox key={category.id} value={String(category.id)} label={category.name} count={formatNumber(category.count)} />
            ))}
        </CheckboxGroup>
    );

    if (grouped.length === 1) {
        return list(grouped[0].items);
    }

    return (
        <Accordion
            look="plain"
            headingLevel="h4"
            defaultValue={grouped.filter((section) => section.items.some((item) => active.categories.includes(item.id))).map((section) => section.key)}
            items={grouped.map((section) => ({
                value: section.key,
                title: section.title,
                meta: formatNumber(section.items.reduce((sum, item) => sum + item.count, 0)),
                content: list(section.items),
            }))}
        />
    );
}

function ColorFilter({ options, active, onChange }: Omit<Props, 'type'>) {
    const [showAll, setShowAll] = useState(false);
    const visible = showAll ? options.colors : options.colors.slice(0, 24);
    const toggle = (id: number) =>
        onChange({ colors: active.colors.includes(id) ? active.colors.filter((value) => value !== id) : [...active.colors, id] });

    return (
        <div>
            <ul className="grid grid-cols-6 gap-1.5" aria-label="Kleur">
                {visible.map((color) => {
                    const pressed = active.colors.includes(color.id);
                    return (
                        <li key={color.id}>
                            <Tooltip label={`${color.name} (${formatNumber(color.count)})`}>
                                <button
                                    type="button"
                                    aria-pressed={pressed}
                                    aria-label={`${color.name}, ${color.count} producten`}
                                    onClick={() => toggle(color.id)}
                                    className={cn(
                                        'flex size-8 cursor-pointer items-center justify-center rounded-md ring-offset-2 transition-[box-shadow,transform] duration-(--duration-fast)',
                                        'hover:scale-105 focus-visible:outline-2 focus-visible:outline-primary',
                                        pressed ? 'ring-2 ring-primary' : 'ring-0',
                                    )}
                                >
                                    <SwatchDot color={color} className="size-7 rounded-md" />
                                </button>
                            </Tooltip>
                        </li>
                    );
                })}
            </ul>
            {options.colors.length > 24 && (
                <button type="button" onClick={() => setShowAll((value) => !value)} className="mt-2 cursor-pointer text-body font-semibold text-primary hover:underline">
                    {showAll ? 'Minder kleuren' : `Alle ${options.colors.length} kleuren`}
                </button>
            )}
        </div>
    );
}

function PriceFilter({ options, active, onChange }: Omit<Props, 'type'>) {
    const { min, max } = options.priceRange;
    const current: [number, number] = [active.price_min ?? min, active.price_max ?? max];
    const [value, setValue] = useState<[number, number]>(current);

    useEffect(() => setValue([active.price_min ?? min, active.price_max ?? max]), [active.price_min, active.price_max, min, max]);

    if (max <= min) {
        return <p className="text-body text-muted">Alle producten kosten {formatCents(min)}.</p>;
    }

    return (
        <div className="flex flex-col gap-3 px-1">
            <p className="flex justify-between text-body tabular-nums text-ink">
                <span>{formatCents(value[0])}</span>
                <span>{formatCents(value[1])}</span>
            </p>
            <RangeSlider
                value={value}
                onValueChange={setValue}
                onValueCommitted={([from, to]) => onChange({ price_min: from > min ? from : null, price_max: to < max ? to : null })}
                min={min}
                max={max}
                step={1}
                thumbLabels={['Minimumprijs', 'Maximumprijs']}
            />
        </div>
    );
}

function ThemeFilter({ options, active, onChange }: Omit<Props, 'type'>) {
    const roots = options.themes.filter((theme) => theme.parent_id === null || !options.themes.some((parent) => parent.id === theme.parent_id));

    return (
        <CheckboxGroup value={strings(active.themes)} onValueChange={(values) => onChange({ themes: ids(values) })} aria-label="Thema">
            {roots.map((theme) => (
                <div key={theme.id} className="flex flex-col gap-2">
                    <Checkbox value={String(theme.id)} label={theme.name} />
                    {options.themes
                        .filter((child) => child.parent_id === theme.id)
                        .map((child) => (
                            <Checkbox key={child.id} value={String(child.id)} label={child.name} className="pl-6" />
                        ))}
                </div>
            ))}
        </CheckboxGroup>
    );
}

function YearFilter({ active, onChange }: Pick<Props, 'active' | 'onChange'>) {
    const current = YEAR_RANGES.find((range) => range.from === active.year_from)?.label ?? 'all';

    return (
        <RadioGroup
            value={current}
            aria-label="Jaar"
            onValueChange={(label) => {
                const range = YEAR_RANGES.find((item) => item.label === label);
                onChange({ year_from: range?.from ?? null, year_to: range?.to ?? null });
            }}
        >
            <RadioItem value="all" label="Alle jaren" />
            {YEAR_RANGES.map((range) => (
                <RadioItem key={range.label} value={range.label} label={range.label} />
            ))}
        </RadioGroup>
    );
}

/** Every catalog filter. Rendered in the sidebar on desktop and in a drawer on mobile. */
export default function FilterPanel({ type, options, active, onChange }: Props) {
    const sections = [
        type !== 'minifig' && options.categories.length > 0 && { value: 'categories', title: 'Categorie', content: <CategoryFilter options={options} active={active} onChange={onChange} /> },
        type === 'minifig' && options.themes.length > 0 && { value: 'themes', title: 'Thema', content: <ThemeFilter options={options} active={active} onChange={onChange} /> },
        type === 'minifig' && { value: 'year', title: 'Jaar', content: <YearFilter active={active} onChange={onChange} /> },
        type !== 'minifig' && options.colors.length > 0 && { value: 'colors', title: 'Kleur', content: <ColorFilter options={options} active={active} onChange={onChange} /> },
        {
            value: 'stock',
            title: 'Voorraad',
            content: (
                <div className="flex flex-col gap-3">
                    <Switch label="Alleen op voorraad" checked={active.in_stock} onCheckedChange={(checked) => onChange({ in_stock: checked })} />
                    {type !== 'minifig' && (
                        <Switch label={`Minimaal ${options.minStockOption} stuks`} checked={active.min_stock} onCheckedChange={(checked) => onChange({ min_stock: checked })} />
                    )}
                </div>
            ),
        },
        { value: 'price', title: type === 'minifig' ? 'Prijs per figuur' : 'Prijs per stuk', content: <PriceFilter options={options} active={active} onChange={onChange} /> },
    ].filter((section): section is { value: string; title: string; content: ReactElement } => Boolean(section));

    return <Accordion look="plain" headingLevel="h3" defaultValue={sections.map((section) => section.value)} items={sections} />;
}
