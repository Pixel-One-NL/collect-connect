import { Head, InfiniteScroll, Link, router } from '@inertiajs/react';
import { FunnelSimpleIcon } from '@phosphor-icons/react/dist/csr/FunnelSimple';
import { GridFourIcon } from '@phosphor-icons/react/dist/csr/GridFour';
import { ListIcon } from '@phosphor-icons/react/dist/csr/List';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { useEffect, useState, type FormEvent } from 'react';

import Container from '@/components/Container';
import ProductCard from '@/components/Shop/Products/ProductCard';
import ProductRow from '@/components/Shop/Products/ProductRow';
import ActiveFilterChips from '@/components/Shop/Catalog/ActiveFilterChips';
import FilterPanel from '@/components/Shop/Catalog/FilterPanel';
import LoadMore from '@/components/Shop/Catalog/LoadMore';
import type { ActiveFilters, CatalogFilterOptions, CatalogType, SortOption } from '@/components/Shop/Catalog/types';
import { useCatalogFilters } from '@/components/Shop/Catalog/useCatalogFilters';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Button from '@/components/UI/Button';
import Chip from '@/components/UI/Chip';
import Drawer from '@/components/UI/Drawer';
import EmptyState from '@/components/UI/EmptyState';
import Input from '@/components/UI/Input';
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
        <form role="search" onSubmit={submit} className="mt-5 flex max-w-xl gap-2">
            <Input
                label={type === 'minifig' ? 'Zoek een minifiguur' : 'Zoek een onderdeel'}
                hideLabel
                type="search"
                size="lg"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Nummer of naam, bv. 3024"
                leading={<MagnifyingGlassIcon size={18} />}
                className="flex-1"
                inputClassName="shadow-raised"
            />
            <Button type="submit" size="lg">
                Zoeken
            </Button>
        </form>
    );
}

export default function Catalog({ title, type, query, total, sorts, filters, active, products }: Props) {
    const { apply, clear, loading } = useCatalogFilters(active);
    const [view, setView] = useState<View>('grid');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const text = copy[type];
    const shown = products.data.length;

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

    const panel = <FilterPanel type={type} options={filters} active={active} onChange={apply} />;
    const defaultQuantity = type === 'minifig' ? 1 : 10;

    return (
        <>
            <Head title={title} />

            <section className="bg-tint">
                <Container className="flex items-end gap-6 pb-8 pt-4">
                    <div className="min-w-0 flex-1">
                        <Breadcrumbs items={[{ label: 'Home', href: home().url }, { label: text.crumb, href: type === 'search' || type === 'new' ? undefined : catalog[type === 'minifig' ? 'minifigs' : 'parts']().url }, ...(title !== text.crumb ? [{ label: title }] : [])]} />
                        <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">
                            {title} <span className="font-medium text-muted tabular-nums">{formatNumber(total)}</span>
                        </h1>
                        <p className="mt-2 max-w-2xl text-body-lg text-text">{text.lead}</p>
                        {(type === 'part' || type === 'search') && <CatalogSearch type={type} initial={query ?? ''} />}
                    </div>
                    <Mascot name={type === 'minifig' ? 'astronaut' : type === 'new' ? 'raket' : 'monteur'} width={160} height={160} priority className="-mb-8 hidden w-36 shrink-0 md:block lg:w-40" />
                </Container>
            </section>

            {filters.groups.length > 0 && (
                <Container className="pt-8">
                    <nav aria-label="Soort onderdeel" className="flex gap-2 overflow-x-auto pb-1">
                        <Chip active={!active.group} onClick={() => apply({ group: null })}>
                            Alle
                        </Chip>
                        {filters.groups.map((group) => (
                            <Chip key={group.slug} active={active.group === group.slug} onClick={() => apply({ group: group.slug, categories: [] })}>
                                {group.name}
                            </Chip>
                        ))}
                    </nav>
                </Container>
            )}

            <Container className="grid gap-8 pb-12 pt-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
                <aside aria-label="Filters" className="hidden lg:block">
                    <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pr-1">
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
                            {active.count > 0 && <span className="rounded-full bg-primary px-1.5 text-caption text-white">{active.count}</span>}
                        </Button>
                        <Select
                            label="Sorteer op"
                            hideLabel
                            size="sm"
                            value={active.sort}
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

                    <ActiveFilterChips options={filters} active={active} onChange={apply} onClear={clear} />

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
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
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
                                    <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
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
