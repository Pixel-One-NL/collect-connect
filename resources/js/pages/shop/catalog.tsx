import { InfiniteScroll, Link, router } from '@inertiajs/react';
import { FunnelSimpleIcon } from '@phosphor-icons/react/dist/csr/FunnelSimple';
import { GridFourIcon } from '@phosphor-icons/react/dist/csr/GridFour';
import { ListIcon } from '@phosphor-icons/react/dist/csr/List';
import { useEffect, useState, type FormEvent } from 'react';

import PageHeader from '@/components/Layout/PageHeader';
import Container from '@/components/Container';
import { SearchBox } from '@/components/Navigation/HeaderSearch';
import ProductCard from '@/components/Shop/Products/ProductCard';
import ProductRow from '@/components/Shop/Products/ProductRow';
import ActiveFilterChips from '@/components/Shop/Catalog/ActiveFilterChips';
import FilterPanel from '@/components/Shop/Catalog/FilterPanel';
import LoadMore from '@/components/Shop/Catalog/LoadMore';
import { currentGroup, type ActiveFilters, type CatalogFilterOptions, type CatalogType, type SortOption } from '@/components/Shop/Catalog/types';
import { useCatalogFilters } from '@/components/Shop/Catalog/useCatalogFilters';
import Button, { buttonClasses } from '@/components/UI/Button';
import { GroupCrumb } from '@/components/UI/Breadcrumbs';
import CategoryMark from '@/components/UI/CategoryMark';
import Chip from '@/components/UI/Chip';
import Drawer from '@/components/UI/Drawer';
import EmptyState from '@/components/UI/EmptyState';
import Mascot from '@/components/UI/Mascot';
import Pagination from '@/components/UI/Pagination';
import Select from '@/components/UI/Select';
import ToggleGroup from '@/components/UI/ToggleGroup';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { contact, home } from '@/routes';
import catalog from '@/routes/catalog';
import sets from '@/routes/sets';
import type { Paginated, Product } from '@/types';

type Props = {
    title: string;
    type: CatalogType;
    query: string | null;
    total: number;
    sorts: SortOption[];
    filters: CatalogFilterOptions;
    active: ActiveFilters;
    products: Paginated<Product>;
};

type View = 'grid' | 'list';
const VIEW_KEY = 'catalog-view';

const copy: Record<CatalogType, { noun: string; lead: string; crumb: string }> = {
    part: { noun: 'onderdelen', crumb: 'Onderdelen', lead: 'Losse LEGO® onderdelen per stuk. Filter op categorie, kleur en voorraad en bestel precies wat je mist.' },
    minifig: { noun: 'minifiguren', crumb: 'Minifiguren', lead: 'Complete minifiguren voor je collectie of om zelf een figuur samen te stellen.' },
    search: { noun: 'resultaten', crumb: 'Zoeken', lead: 'Zoek op onderdeelnummer, naam of kleur.' },
    new: { noun: 'nieuwe artikelen', crumb: 'Nieuw binnen', lead: 'Onderdelen en minifiguren die de afgelopen 30 dagen zijn binnengekomen.' },
};

function CatalogSearch({ type, initial }: { type: CatalogType; initial: string }) {
    const [value, setValue] = useState(initial);

    useEffect(() => setValue(initial), [initial]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get(catalog.search.url({ query: { q: value.trim() } }));
    };

    return (
        <SearchBox
            size="lg"
            value={value}
            onValueChange={setValue}
            onSubmit={submit}
            aria-label={type === 'minifig' ? 'Zoek een minifiguur' : 'Zoek een onderdeel'}
            placeholder="Nummer of naam, bv. 3024"
            formClassName="mt-5 max-w-xl"
            submit={
                <button type="submit" className={cn(buttonClasses({ size: 'lg' }), '-mr-px h-[calc(100%+2px)] shrink-0 rounded-l-none')}>
                    Zoeken
                </button>
            }
        />
    );
}

export default function Catalog({ title, type, query, total, sorts, filters, active, products }: Props) {
    const { selected, apply, clear, loading } = useCatalogFilters(active);
    const [view, setView] = useState<View>('grid');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const text = copy[type];
    const shown = products.data.length;
    // Title and breadcrumbs follow the loaded results, the controls follow the shopper's choice.
    const group = type === 'part' && (active.group || active.categories.length === 1) ? currentGroup(filters, active) : undefined;
    const selectedGroup = currentGroup(filters, selected);

    useEffect(() => {
        const saved = window.localStorage.getItem(VIEW_KEY);
        if (saved === 'grid' || saved === 'list') {
            setView(saved);
        }
    }, []);

    const changeView = (next: View) => {
        setView(next);
        window.localStorage.setItem(VIEW_KEY, next);
    };

    const panel = <FilterPanel type={type} options={filters} active={selected} onChange={apply} />;
    const defaultQuantity = type === 'minifig' ? 1 : 10;

    return (
        <>
            <PageHeader
                breadcrumbs={[{ label: 'Home', href: home().url }, { label: text.crumb, href: type === 'search' || type === 'new' ? undefined : catalog[type === 'minifig' ? 'minifigs' : 'parts']().url }, ...(group && group.name !== title ? [{ label: <GroupCrumb name={group.name} color={group.color} />, href: catalog.parts.url({ query: { group: group.slug } }) }] : []), ...(title !== text.crumb ? [{ label: title }] : [])]}
                title={
                    <>
                        {group && <CategoryMark color={group.color} size="h-[0.72em] w-[0.9em]" className="mr-3 inline-block align-[-0.02em]" />}
                        {title} <span className="font-normal text-muted tabular-nums">{formatNumber(total)}</span>
                    </>
                }
                lead={text.lead}
                figure={<Mascot name={type === 'minifig' ? 'astronaut' : type === 'new' ? 'raket' : 'monteur'} width={160} height={160} priority className="-mb-8 hidden w-36 shrink-0 md:block lg:w-40" />}
            >
                {(type === 'part' || type === 'search') && <CatalogSearch type={type} initial={query ?? ''} />}
            </PageHeader>

            {filters.groups.length > 0 && (
                <Container className="pt-10 lg:hidden">
                    <nav aria-label="Soort onderdeel" className="flex gap-2 max-md:overflow-x-auto max-md:pb-1 md:flex-wrap">
                        <Chip active={!selectedGroup} onClick={() => apply({ group: null, categories: [] })}>
                            Alle
                        </Chip>
                        {filters.groups.map((item) => (
                            <Chip key={item.slug} active={selectedGroup?.slug === item.slug} onClick={() => apply({ group: item.slug, categories: [] })} leading={<CategoryMark color={item.color} />} className="shrink-0">
                                {item.name}
                            </Chip>
                        ))}
                    </nav>
                </Container>
            )}

            <Container className={cn('grid gap-8 pb-12 lg:grid-cols-[16rem_minmax(0,1fr)]', filters.groups.length > 0 ? 'pt-6 lg:pt-10' : 'pt-10')}>
                <aside aria-label="Filters" className="hidden lg:block">
                    <div>
                        <h2 className="sr-only">Filters</h2>
                        {panel}
                        {type === 'part' && (
                            <p className="mt-4 rounded-md bg-tint p-3 text-caption text-text">
                                Weet je het setnummer? <Link href={sets.index().url} className="font-semibold text-primary hover:underline">Zoek op set</Link> en zie wat erin zit.
                            </p>
                        )}
                    </div>
                </aside>

                <section aria-labelledby="results-title" className="flex min-w-0 flex-col gap-4">
                    <h2 id="results-title" className="sr-only">
                        Resultaten
                    </h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="mr-auto text-body text-text" aria-live="polite">
                            <strong className="text-ink tabular-nums">{formatNumber(total)}</strong> {text.noun}
                        </p>
                        <Button variant="secondary" onClick={() => setDrawerOpen(true)} className="lg:hidden">
                            <FunnelSimpleIcon size={16} />
                            Filters
                            {active.count > 0 && <span className="rounded-sm bg-primary px-1.5 text-caption text-white">{active.count}</span>}
                        </Button>
                        <Select
                            label="Sorteer op"
                            hideLabel
                            size="sm"
                            value={selected.sort}
                            onValueChange={(sort) => apply({ sort })}
                            options={sorts}
                            triggerClassName="min-w-44"
                        />
                        <ToggleGroup
                            aria-label="Weergave"
                            size="sm"
                            value={[view]}
                            onValueChange={(next) => next[0] && changeView(next[0])}
                            options={[
                                { value: 'grid', label: <GridFourIcon size={16} />, 'aria-label': 'Raster' },
                                { value: 'list', label: <ListIcon size={16} />, 'aria-label': 'Lijst' },
                            ]}
                        />
                    </div>

                    <ActiveFilterChips options={filters} active={selected} onChange={apply} onClear={clear} />

                    <div className={cn('transition-opacity duration-(--duration-base)', loading && 'pointer-events-none opacity-60')} aria-busy={loading}>
                        {shown === 0 ? (
                            <EmptyState
                                mascot="monteur"
                                title={query ? `Geen ${text.noun} gevonden voor “${query}”` : `Geen ${text.noun} gevonden`}
                                text="Pas je filters aan of vraag het ons: we zoeken het graag voor je uit."
                                action={
                                    <div className="flex flex-wrap gap-2">
                                        {active.count > 0 && (
                                            <Button variant="secondary" onClick={clear}>
                                                Wis filters
                                            </Button>
                                        )}
                                        <Button as="link" href={contact().url}>
                                            Vraag een onderdeel aan
                                        </Button>
                                    </div>
                                }
                            />
                        ) : (
                            <InfiniteScroll
                                data="products"
                                manual
                                onlyNext
                                next={({ fetch, loading: fetching, hasMore }) => (
                                    <LoadMore shown={shown} total={total} noun={text.noun} loading={fetching} onLoad={hasMore ? fetch : undefined} />
                                )}
                            >
                                {view === 'grid' ? (
                                    <div className="compartments grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
                                        {products.data.map((product, index) => (
                                            <ProductCard
                                                key={product.id}
                                                product={product}
                                                defaultQuantity={defaultQuantity}
                                                className="animate-rise-in"
                                                style={{ animationDelay: `${Math.min(index % 48, 8) * 30}ms` }}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
                                        {products.data.map((product) => (
                                            <ProductRow key={product.id} product={product} defaultQuantity={defaultQuantity} />
                                        ))}
                                    </ul>
                                )}
                            </InfiniteScroll>
                        )}
                    </div>

                    <Pagination pagination={products} label="Pagina's" />
                </section>
            </Container>

            <Drawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                side="left"
                title="Filters"
                bodyClassName="px-4"
                footer={
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="secondary" onClick={clear}>
                            Wis alles
                        </Button>
                        <Button onClick={() => setDrawerOpen(false)}>Toon {formatNumber(total)}</Button>
                    </div>
                }
            >
                {panel}
            </Drawer>
        </>
    );
}
