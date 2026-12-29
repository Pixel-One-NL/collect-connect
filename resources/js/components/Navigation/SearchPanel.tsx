import { Link } from '@inertiajs/react';
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { UserIcon } from '@phosphor-icons/react/dist/csr/User';
import { Fragment, type ReactNode } from 'react';

import Button from '@/components/UI/Button';
import Mascot from '@/components/UI/Mascot';
import { Skeleton } from '@/components/UI/Primitives';
import { SwatchDot } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import { formatCents, formatNumber } from '@/lib/format';
import { search as searchRoute } from '@/routes/catalog';

import type { ProductHit, SearchHits, SetHit } from './useSearchResults';

export type SearchFilter = 'all' | 'products' | 'minifigs' | 'sets';
type Group = Exclude<SearchFilter, 'all'> | 'suggest';

/** One selectable row: a result that links somewhere, or a suggestion that fills the field. */
export type SearchOption = {
    id: string;
    group: Group;
    href?: string;
    pick?: string;
    title: string;
    image?: string | null;
    meta?: ReactNode;
    aside?: ReactNode;
};

const GROUP_LIMIT = 5;
const GROUPS: { key: Exclude<SearchFilter, 'all'>; label: string; icon: ReactNode }[] = [
    { key: 'products', label: 'Onderdelen', icon: <CubeIcon size={18} aria-hidden="true" /> },
    { key: 'minifigs', label: 'Minifiguren', icon: <UserIcon size={18} aria-hidden="true" /> },
    { key: 'sets', label: 'Sets', icon: <PackageIcon size={18} aria-hidden="true" /> },
];

function priceAside(hit: ProductHit): ReactNode {
    if (hit.priceMin === null) {
        return null;
    }
    const from = hit.priceMax !== null && hit.priceMax !== hit.priceMin;

    return (
        <span className="text-body font-semibold tabular-nums text-ink">
            {from && <small className="mr-1 text-caption font-normal text-muted">vanaf</small>}
            {formatCents(hit.priceMin)}
        </span>
    );
}

function productOption(hit: ProductHit, group: 'products' | 'minifigs'): SearchOption {
    const colors = hit.sibling_colors ?? [];

    return {
        id: `${group}-${hit.id}`,
        group,
        href: hit.url,
        title: hit.title,
        image: hit.image,
        meta: (
            <>
                {hit.lego_number && <span>{hit.lego_number}</span>}
                {colors.length > 1 && (
                    <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex gap-0.5" aria-hidden="true">
                            {colors.slice(0, 5).map((color) => (
                                <SwatchDot key={color.id} color={{ hex: color.color.hex ?? '', name: color.color.name }} className="size-2" />
                            ))}
                        </span>
                        <span>{colors.length} kleuren</span>
                    </>
                )}
            </>
        ),
        aside: priceAside(hit),
    };
}

function setOption(hit: SetHit): SearchOption {
    return {
        id: `sets-${hit.id}`,
        group: 'sets',
        href: hit.url,
        title: hit.name,
        image: hit.image,
        meta: (
            <span>
                {hit.set_num} · {hit.year} · {formatNumber(hit.num_parts)} onderdelen
            </span>
        ),
    };
}

/** Flat list of rows in display order; keyboard navigation walks this list. */
export function buildOptions(hits: SearchHits, filter: SearchFilter, popular: string[], term: string): SearchOption[] {
    if (term === '') {
        return popular.map((query) => ({ id: `suggest-${query}`, group: 'suggest', pick: query, title: query }));
    }

    const limit = filter === 'all' ? GROUP_LIMIT : Number.POSITIVE_INFINITY;
    const options: SearchOption[] = [];
    if (filter === 'all' || filter === 'products') {
        options.push(...hits.products.slice(0, limit).map((hit) => productOption(hit, 'products')));
    }
    if (filter === 'all' || filter === 'minifigs') {
        options.push(...hits.minifigs.slice(0, limit).map((hit) => productOption(hit, 'minifigs')));
    }
    if (filter === 'all' || filter === 'sets') {
        options.push(...hits.sets.slice(0, limit).map(setOption));
    }

    return options;
}

/** Wraps every occurrence of the query's words in <mark>. */
function Highlight({ text, term }: { text: string; term: string }) {
    const words = term
        .split(/\s+/)
        .filter((word) => word.length > 0)
        .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (words.length === 0) {
        return <>{text}</>;
    }
    const parts = text.split(new RegExp(`(${words.join('|')})`, 'gi'));

    return (
        <>
            {parts.map((part, index) =>
                index % 2 === 1 ? (
                    <mark key={index} className="bg-yellow-soft text-inherit">
                        {part}
                    </mark>
                ) : (
                    <Fragment key={index}>{part}</Fragment>
                ),
            )}
        </>
    );
}

function OptionRow({ option, id, active, term, onPick, onHover }: { option: SearchOption; id: string; active: boolean; term: string; onPick: (query: string) => void; onHover: () => void }) {
    const classes = cn(
        'grid min-h-14 cursor-pointer grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-1.5 text-ink transition-colors duration-(--duration-fast)',
        active ? 'bg-tint' : 'hover:bg-surface-soft',
    );
    const content = (
        <>
            <span className="flex size-11 items-center justify-center text-muted">
                {option.image ? <img src={option.image} alt="" loading="lazy" className="max-h-11 max-w-11 mix-blend-multiply" /> : <CubeIcon size={18} aria-hidden="true" />}
            </span>
            <span className="min-w-0">
                <span className="block truncate text-body font-semibold">
                    <Highlight text={option.title} term={term} />
                </span>
                {option.meta && <span className="flex items-center gap-1 truncate text-caption text-muted">{option.meta}</span>}
            </span>
            <span className="text-right">{option.aside}</span>
        </>
    );

    return (
        <li role="option" id={id} aria-selected={active} onMouseMove={onHover}>
            {option.href ? (
                <Link href={option.href} tabIndex={-1} className={classes}>
                    {content}
                </Link>
            ) : (
                <button type="button" tabIndex={-1} onClick={() => option.pick && onPick(option.pick)} className={cn(classes, 'w-full min-h-10! grid-cols-[24px_minmax(0,1fr)] text-left')}>
                    <MagnifyingGlassIcon size={16} className="justify-self-center text-muted" aria-hidden="true" />
                    <span className="truncate text-body">{option.title}</span>
                </button>
            )}
        </li>
    );
}

function SkeletonRows() {
    return (
        <div aria-hidden="true" className="py-1">
            {[0, 1, 2, 3].map((row) => (
                <div key={row} className="grid min-h-14 grid-cols-[44px_1fr_56px] items-center gap-3 px-4 py-1">
                    <Skeleton className="size-10 rounded-md" />
                    <div className="flex flex-col gap-1.5">
                        <Skeleton className="h-3.5 w-2/3" />
                        <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-3.5 w-full" />
                </div>
            ))}
        </div>
    );
}

export type SearchPanelProps = {
    listboxId: string;
    optionId: (index: number) => string;
    term: string;
    hits: SearchHits;
    options: SearchOption[];
    activeIndex: number;
    filter: SearchFilter;
    loading: boolean;
    error: boolean;
    onRetry: () => void;
    onFilter: (filter: SearchFilter) => void;
    onPick: (query: string) => void;
    onHover: (index: number) => void;
    className?: string;
};

/** Results panel under the search box: filters, grouped rows, footer with "all results". */
export default function SearchPanel({ listboxId, optionId, term, hits, options, activeIndex, filter, loading, error, onRetry, onFilter, onPick, onHover, className }: SearchPanelProps) {
    const counts = { products: hits.products.length, minifigs: hits.minifigs.length, sets: hits.sets.length };
    const total = counts.products + counts.minifigs + counts.sets;
    const allUrl = searchRoute.url({ query: { q: term } });
    const showFilters = term !== '' && !loading && total > 0;

    let body: ReactNode;
    if (term !== '' && loading && options.length === 0) {
        body = <SkeletonRows />;
    } else if (error) {
        body = (
            <div role="alert" className="flex flex-col items-center gap-3 px-4 py-6 text-center text-body text-text">
                Zoeken lukt nu even niet.
                <Button variant="secondary" size="sm" onClick={onRetry}>
                    Opnieuw proberen
                </Button>
            </div>
        );
    } else if (term !== '' && !loading && total === 0) {
        body = (
            <div className="flex flex-col items-center gap-2 px-4 py-6 text-center text-body text-text">
                <Mascot name="duiker" width={72} height={72} decorative className="size-18" />
                <strong className="text-body-lg text-ink">Niets gevonden voor “{term}”</strong>
                <span>Probeer een onderdeelnummer, een andere schrijfwijze of zoek op kleur.</span>
            </div>
        );
    } else {
        let index = -1;
        const groups = term === '' ? [{ key: 'suggest' as const, label: 'Vaak gezocht', icon: null }] : GROUPS;
        body = (
            <ul id={listboxId} role="listbox" aria-label="Zoeksuggesties" className="py-1">
                {groups.map((group) => {
                    const rows = options.filter((option) => option.group === group.key);
                    if (rows.length === 0) {
                        return null;
                    }
                    const more = group.key !== 'suggest' && filter === 'all' ? counts[group.key] - rows.length : 0;

                    return (
                        <li key={group.key} role="presentation" className="not-first:mt-1 not-first:border-t not-first:border-line-soft not-first:pt-1">
                            <div className="flex items-center justify-between px-4 pb-1 pt-3 text-h4 text-ink">
                                <span>{group.label}</span>
                                {more > 0 && (
                                    <button type="button" tabIndex={-1} onClick={() => onFilter(group.key as SearchFilter)} className="cursor-pointer text-primary underline underline-offset-4 hover:text-primary-hover">
                                        Alle {counts[group.key as keyof typeof counts]}
                                    </button>
                                )}
                            </div>
                            <ul role="group" aria-label={group.label}>
                                {rows.map((option) => {
                                    index += 1;
                                    const current = index;

                                    return <OptionRow key={option.id} id={optionId(current)} option={option} active={current === activeIndex} term={term} onPick={onPick} onHover={() => onHover(current)} />;
                                })}
                            </ul>
                        </li>
                    );
                })}
            </ul>
        );
    }

    return (
        <div className={cn('flex flex-col overflow-hidden bg-surface', className)}>
            {showFilters && (
                <div role="toolbar" aria-label="Filter resultaten" className="flex shrink-0 gap-5 overflow-x-auto border-b border-line px-4 [scrollbar-width:none]">
                    {(
                        [
                            ['all', 'Alles', total],
                            ['products', 'Onderdelen', counts.products],
                            ['minifigs', 'Minifiguren', counts.minifigs],
                            ['sets', 'Sets', counts.sets],
                        ] as const
                    )
                        .filter(([, , count]) => count > 0)
                        .map(([value, label, count]) => (
                            <button
                                key={value}
                                type="button"
                                tabIndex={-1}
                                aria-pressed={filter === value}
                                onClick={() => onFilter(value)}
                                className={cn(
                                    'h-10 shrink-0 cursor-pointer border-b-2 text-body font-semibold transition-colors duration-(--duration-fast)',
                                    filter === value ? 'border-primary text-ink' : 'border-transparent text-text hover:text-ink',
                                )}
                            >
                                {label} <span className="font-normal text-muted">{count}</span>
                            </button>
                        ))}
                </div>
            )}
            <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain transition-opacity duration-(--duration-base)', loading && options.length > 0 && 'opacity-60')}>{body}</div>
            {term !== '' && (
                <Link href={allUrl} className="shrink-0 border-t border-line px-4 py-3 text-body font-semibold text-primary underline underline-offset-4 hover:bg-surface-soft">
                    Alle resultaten voor “{term}”
                </Link>
            )}
        </div>
    );
}
