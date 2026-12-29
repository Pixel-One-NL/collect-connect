import { router } from '@inertiajs/react';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { useState, type ReactNode } from 'react';

import Container from '@/components/Container';
import ProductImage from '@/components/Shop/Products/ProductImage';
import SetCard from '@/components/Shop/Sets/SetCard';
import SetItemCard from '@/components/Shop/Sets/SetItemCard';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Button from '@/components/UI/Button';
import EmptyState from '@/components/UI/EmptyState';
import Pagination, { type PaginationProps } from '@/components/UI/Pagination';
import Select from '@/components/UI/Select';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { home } from '@/routes';
import setRoutes from '@/routes/sets';
import type { LegoSet, SetItem } from '@/types';

type Listing = { data: SetItem[]; total: number; current_page: number; last_page: number };
type FilterKey = 'category_id' | 'color_id';
type FilterOption = { id: number; name: string };

type Props = {
    set: { data: LegoSet };
    theme: string | null;
    parts: Listing;
    minifigs: Listing;
    subsets: { data: LegoSet[] };
    filters: { categories: FilterOption[]; colors: FilterOption[] };
    active: Record<FilterKey, number | null>;
};

const ALL = 'all';

function toOptions(options: FilterOption[]) {
    return [{ value: ALL, label: 'Alles' }, ...options.map((option) => ({ value: String(option.id), label: option.name }))];
}

/** Section with a counted heading; pagination jumps to its id. */
function Contents({ id, title, count, children }: { id?: string; title: string; count: number; children: ReactNode }) {
    return (
        <section id={id} aria-label={title} className="scroll-mt-36 pt-14 first:pt-10">
            <h2 className="mb-4 text-h2 text-ink">
                {title} <span className="font-normal text-muted tabular-nums">{formatNumber(count)}</span>
            </h2>
            {children}
        </section>
    );
}

function Items({ listing, label }: { listing: Listing; label: string }) {
    return (
        <>
            <div className="compartments grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {listing.data.map((item, index) => (
                    <SetItemCard key={`${item.id}-${item.lego_number}-${item.color?.name}-${index}`} item={item} />
                ))}
            </div>
            <Pagination pagination={listing as PaginationProps['pagination']} label={`${label} paginering`} fragment={label.toLowerCase()} />
        </>
    );
}

export default function SetPage({ set: { data: set }, theme, parts, minifigs, subsets, filters, active }: Props) {
    const [loading, setLoading] = useState(false);
    const filtered = active.category_id !== null || active.color_id !== null;
    const hasParts = parts.total > 0 || filtered;

    const visit = (next: Partial<Record<FilterKey, string>>) => {
        router.get(set.url, next, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const updateFilter = (key: FilterKey, value: string) => {
        const next: Partial<Record<FilterKey, string>> = {};
        for (const name of ['category_id', 'color_id'] as const) {
            const current = name === key ? value : String(active[name] ?? ALL);
            if (current !== ALL) {
                next[name] = current;
            }
        }
        visit(next);
    };

    const facts = [
        { label: 'Setnummer', value: set.set_num },
        { label: 'Jaar', value: set.year },
        { label: 'Aantal onderdelen', value: set.num_parts ? formatNumber(set.num_parts) : null },
        { label: 'Thema', value: theme },
    ].filter((fact) => fact.value);

    return (
        <>
            <section className="bg-tint">
                <Container className="pb-8 pt-4">
                    <Breadcrumbs items={[{ label: 'Home', href: home().url }, { label: 'Sets', href: setRoutes.index.url() }, { label: set.name }]} />
                    <div className="mt-4 grid items-center gap-x-10 gap-y-5 sm:grid-cols-[16rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]">
                        <div className="flex h-52 items-center justify-center overflow-hidden rounded-md border border-tint-line bg-surface p-4 text-line-strong sm:h-56 lg:h-72">
                            {set.image ? <ProductImage src={set.image} alt={set.name} className="size-full" /> : <PackageIcon size={48} aria-hidden="true" />}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-h1 text-balance text-ink">{set.name}</h1>
                            <dl className="mt-4 grid max-w-md grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-body">
                                {facts.map((fact) => (
                                    <div key={fact.label} className="contents">
                                        <dt className="text-text">{fact.label}</dt>
                                        <dd className="font-semibold tabular-nums text-ink">{fact.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </Container>
            </section>

            <Container className="pb-12">
                {subsets.data.length > 0 && (
                    <Contents title="Sets in deze bundel" count={subsets.data.length}>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(17.5rem,1fr))] gap-3">
                            {subsets.data.map((subset) => (
                                <SetCard key={subset.id} set={subset} compact />
                            ))}
                        </div>
                    </Contents>
                )}

                {hasParts && (
                    <Contents id="onderdelen" title="Onderdelen" count={parts.total}>
                        <div className="mb-4 flex flex-wrap items-end gap-3">
                            <Select
                                label="Categorie"
                                options={toOptions(filters.categories)}
                                value={String(active.category_id ?? ALL)}
                                onValueChange={(value) => updateFilter('category_id', value)}
                                className="min-w-0 flex-1 sm:max-w-60"
                            />
                            <Select
                                label="Kleur"
                                options={toOptions(filters.colors)}
                                value={String(active.color_id ?? ALL)}
                                onValueChange={(value) => updateFilter('color_id', value)}
                                className="min-w-0 flex-1 sm:max-w-60"
                            />
                            {filtered && (
                                <Button variant="quiet" onClick={() => visit({})}>
                                    Filters wissen
                                </Button>
                            )}
                        </div>
                        <p className="sr-only" aria-live="polite">
                            {formatNumber(parts.total)} onderdelen
                        </p>
                        <div className={cn('transition-opacity duration-(--duration-base)', loading && 'pointer-events-none opacity-60')} aria-busy={loading}>
                            {parts.data.length > 0 ? <Items listing={parts} label="Onderdelen" /> : <EmptyState mascot="monteur" title="Geen onderdelen gevonden voor deze selectie." />}
                        </div>
                    </Contents>
                )}

                {minifigs.total > 0 && (
                    <Contents id="minifiguren" title="Minifiguren" count={minifigs.total}>
                        <Items listing={minifigs} label="Minifiguren" />
                    </Contents>
                )}

                {!hasParts && minifigs.total === 0 && subsets.data.length === 0 && (
                    <EmptyState
                        className="mt-10"
                        mascot="monteur"
                        title="Geen onderdelen gevonden"
                        text="We weten nog niet wat er in deze set zit."
                        action={
                            <Button as="link" variant="secondary" href={setRoutes.index.url()}>
                                Bekijk alle sets
                            </Button>
                        }
                    />
                )}
            </Container>
        </>
    );
}
