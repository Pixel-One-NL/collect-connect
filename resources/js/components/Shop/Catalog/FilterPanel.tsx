import { useEffect, useState, type FormEvent, type ReactElement } from 'react';

import Accordion from '@/components/UI/Accordion';
import Checkbox from '@/components/UI/Checkbox';
import CheckboxGroup from '@/components/UI/CheckboxGroup';
import Input from '@/components/UI/Input';
import RadioGroup, { RadioItem } from '@/components/UI/RadioGroup';
import RangeSlider from '@/components/UI/Slider';
import { SwatchDot } from '@/components/UI/Swatch';
import Switch from '@/components/UI/Switch';
import { formatCents, formatNumber } from '@/lib/format';

import CategoryFilter from './CategoryFilter';
import { YEAR_RANGES, type CatalogType, type FilterProps, type ThemeOption } from './types';

type Props = FilterProps & { type: CatalogType };

const ids = (values: string[]) => values.map(Number);
const strings = (values: number[]) => values.map(String);

function ShowAll({ open, onToggle, label }: { open: boolean; onToggle: () => void; label: string }) {
    return (
        <button
            type="button"
            aria-expanded={open}
            onClick={onToggle}
            className="mt-2 min-h-8 cursor-pointer rounded-sm text-body font-semibold text-primary outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        >
            {open ? 'Minder tonen' : label}
        </button>
    );
}

const COLORS_SHOWN = 8;

/** Most common colours first, by name; the rest behind a search field. */
function ColorFilter({ options, active, onChange }: FilterProps) {
    const [showAll, setShowAll] = useState(false);
    const [term, setTerm] = useState('');
    const common = [...options.colors].sort((a, b) => b.count - a.count).slice(0, COLORS_SHOWN);
    const visible = showAll
        ? options.colors.filter((color) => color.name.toLowerCase().includes(term.trim().toLowerCase()))
        : [...common, ...options.colors.filter((color) => active.colors.includes(color.id) && !common.includes(color))];

    return (
        <div>
            {showAll && <Input label="Zoek een kleur" hideLabel placeholder="Zoek een kleur" value={term} onChange={(event) => setTerm(event.target.value)} className="mb-3" />}
            <CheckboxGroup value={strings(active.colors)} onValueChange={(values) => onChange({ colors: ids(values) })} aria-label="Kleur">
                {visible.map((color) => (
                    <Checkbox
                        key={color.id}
                        value={String(color.id)}
                        label={
                            <span className="flex items-center gap-2">
                                <SwatchDot color={color} className="size-4" />
                                {color.name}
                            </span>
                        }
                        count={formatNumber(color.count)}
                        className="py-0.5"
                    />
                ))}
            </CheckboxGroup>
            {visible.length === 0 && <p className="text-body text-muted">Geen kleur met deze naam.</p>}
            {options.colors.length > COLORS_SHOWN && (
                <ShowAll
                    open={showAll}
                    label={`Alle ${options.colors.length} kleuren`}
                    onToggle={() => {
                        setShowAll((value) => !value);
                        setTerm('');
                    }}
                />
            )}
        </div>
    );
}

const SLIDER_STEPS = 100;

const toField = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

/** "0,05" or "0.05" in euros to cents; null when it is not an amount. */
function toCents(value: string): number | null {
    const euros = Number(value.replace('€', '').trim().replace(',', '.'));

    return value.trim() === '' || !Number.isFinite(euros) || euros < 0 ? null : Math.round(euros * 100);
}

/** From and to price: typed exactly, or dragged on a scale that gives cheap parts most of the room. */
function PriceFilter({ options, active, onChange }: FilterProps) {
    const min = Math.max(1, options.priceRange.min);
    const max = options.priceRange.max;
    const from = active.price_min ?? min;
    const to = active.price_max ?? max;
    const [fields, setFields] = useState<[string, string]>([toField(from), toField(to)]);

    useEffect(() => setFields([toField(from), toField(to)]), [from, to]);

    if (max <= min) {
        return <p className="text-body text-muted">Alle producten kosten {formatCents(max)}.</p>;
    }

    const toPosition = (cents: number) => Math.round((Math.log(Math.min(Math.max(cents, min), max) / min) / Math.log(max / min)) * SLIDER_STEPS);
    const toPrice = (position: number) => Math.round(min * (max / min) ** (position / SLIDER_STEPS));
    const values: [number, number] = [toCents(fields[0]) ?? min, toCents(fields[1]) ?? max];

    const commit = (first: number, second: number) => {
        const [low, high] = first <= second ? [first, second] : [second, first];
        const price_min = low > min ? low : null;
        const price_max = high < max ? high : null;

        setFields([toField(price_min ?? min), toField(price_max ?? max)]);
        if (price_min !== active.price_min || price_max !== active.price_max) {
            onChange({ price_min, price_max });
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        commit(...values);
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
                {(['Van', 'Tot'] as const).map((label, index) => (
                    <Input
                        key={label}
                        label={label}
                        aria-label={`${label} (euro)`}
                        inputMode="decimal"
                        leading="€"
                        value={fields[index]}
                        onChange={(event) => setFields(index === 0 ? [event.target.value, fields[1]] : [fields[0], event.target.value])}
                        onBlur={() => commit(...values)}
                        inputClassName="tabular-nums"
                    />
                ))}
            </div>
            <div className="px-2">
                <RangeSlider
                    value={[toPosition(Math.min(...values)), toPosition(Math.max(...values))]}
                    onValueChange={([low, high]) => setFields([toField(toPrice(low)), toField(toPrice(high))])}
                    onValueCommitted={([low, high]) => commit(toPrice(low), toPrice(high))}
                    min={0}
                    max={SLIDER_STEPS}
                    thumbLabels={['Minimumprijs', 'Maximumprijs']}
                    formatThumb={(position) => formatCents(toPrice(position))}
                />
            </div>
            <button type="submit" className="sr-only" tabIndex={-1}>
                Prijs toepassen
            </button>
        </form>
    );
}

const THEMES_SHOWN = 10;

/** Main themes; a theme's sub-themes appear once it is chosen and replace it, so they narrow the list. */
function ThemeFilter({ options, active, onChange }: FilterProps) {
    const [showAll, setShowAll] = useState(false);
    const isRoot = (theme: ThemeOption) => theme.parent_id === null || !options.themes.some((parent) => parent.id === theme.parent_id);
    const childrenOf = (id: number): ThemeOption[] => options.themes.filter((theme) => theme.parent_id === id).flatMap((child) => [child, ...childrenOf(child.id)]);
    const parentsOf = (theme: ThemeOption): number[] => {
        const parent = options.themes.find((item) => item.id === theme.parent_id);
        return parent ? [parent.id, ...parentsOf(parent)] : [];
    };

    const toggle = (theme: ThemeOption, checked: boolean) => {
        const related = [theme.id, ...parentsOf(theme), ...childrenOf(theme.id).map((child) => child.id)];
        onChange({ themes: checked ? [...active.themes.filter((id) => !related.includes(id)), theme.id] : active.themes.filter((id) => id !== theme.id) });
    };

    const roots = options.themes.filter(isRoot);
    const isOpen = (theme: ThemeOption) => [theme, ...childrenOf(theme.id)].some((item) => active.themes.includes(item.id));
    const visible = showAll ? roots : roots.filter((theme, index) => index < THEMES_SHOWN || isOpen(theme));

    const row = (theme: ThemeOption, className?: string) => (
        <Checkbox key={theme.id} checked={active.themes.includes(theme.id)} onCheckedChange={(checked) => toggle(theme, checked)} label={theme.name} className={className ?? 'py-0.5'} />
    );

    return (
        <div>
            <div role="group" aria-label="Thema" className="flex flex-col gap-2">
                {visible.map((theme) => (
                    <div key={theme.id} className="flex flex-col gap-2">
                        {row(theme)}
                        {isOpen(theme) && childrenOf(theme.id).map((child) => row(child, 'py-0.5 pl-6'))}
                    </div>
                ))}
            </div>
            {roots.length > THEMES_SHOWN && <ShowAll open={showAll} label={`Alle ${roots.length} thema's`} onToggle={() => setShowAll((value) => !value)} />}
        </div>
    );
}

function YearFilter({ active, onChange }: Omit<FilterProps, 'options'>) {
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
    const [closed, setClosed] = useState<string[]>([]);

    const sections = [
        type !== 'minifig' && options.categories.length > 0 && { value: 'categories', title: 'Categorie', content: <CategoryFilter options={options} active={active} onChange={onChange} /> },
        type === 'minifig' && options.themes.length > 0 && { value: 'themes', title: 'Thema', content: <ThemeFilter options={options} active={active} onChange={onChange} /> },
        type === 'minifig' && { value: 'year', title: 'Jaar', content: <YearFilter active={active} onChange={onChange} /> },
        type !== 'minifig' && options.colors.length > 0 && { value: 'colors', title: 'Kleur', content: <ColorFilter options={options} active={active} onChange={onChange} /> },
        { value: 'price', title: type === 'minifig' ? 'Prijs per figuur' : 'Prijs per stuk', content: <PriceFilter options={options} active={active} onChange={onChange} /> },
        {
            value: 'stock',
            title: 'Voorraad',
            content: (
                <div className="flex flex-col gap-3">
                    <Switch label="Alleen op voorraad" checked={active.in_stock} onCheckedChange={(checked) => onChange(checked ? { in_stock: true } : { in_stock: false, min_stock: false })} />
                    {type !== 'minifig' && (
                        <Switch label={`Minimaal ${options.minStockOption} stuks`} checked={active.min_stock} onCheckedChange={(checked) => onChange(checked ? { in_stock: true, min_stock: true } : { min_stock: false })} />
                    )}
                </div>
            ),
        },
    ].filter((section): section is { value: string; title: string; content: ReactElement } => Boolean(section));

    const all = sections.map((section) => section.value);

    return (
        <Accordion
            look="plain"
            headingLevel="h3"
            value={all.filter((value) => !closed.includes(value))}
            onValueChange={(open) => setClosed(all.filter((value) => !open.includes(value)))}
            items={sections}
        />
    );
}
