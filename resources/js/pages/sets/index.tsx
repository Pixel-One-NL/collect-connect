import { router } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';

import PageHeader from '@/components/Layout/PageHeader';
import Container from '@/components/Container';
import { SearchBox } from '@/components/Navigation/HeaderSearch';
import SetCard from '@/components/Shop/Sets/SetCard';
import Button, { buttonClasses } from '@/components/UI/Button';
import EmptyState from '@/components/UI/EmptyState';
import Mascot from '@/components/UI/Mascot';
import Pagination from '@/components/UI/Pagination';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { home } from '@/routes';
import setRoutes from '@/routes/sets';
import type { LegoSet, Paginated } from '@/types';

export default function SetsIndex({ sets, query }: { sets: Paginated<LegoSet>; query: string }) {
    const [value, setValue] = useState(query);
    const [loading, setLoading] = useState(false);

    useEffect(() => setValue(query), [query]);

    const search = (term: string) => {
        router.get(setRoutes.index.url(), term ? { q: term } : {}, {
            preserveState: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        search(value.trim());
    };

    return (
        <>
            <PageHeader
                breadcrumbs={[{ label: 'Home', href: home().url }, { label: 'Sets' }]}
                title={
                    <>
                        Sets <span className="font-normal text-muted tabular-nums">{formatNumber(sets.meta.total)}</span>
                    </>
                }
                lead="Zoek je LEGO® set op nummer of naam, bekijk welke onderdelen en minifiguren erin zitten en bestel los wat je mist."
                figure={<Mascot name="monteur" width={160} height={160} priority decorative className="-mb-8 hidden w-36 shrink-0 md:block lg:w-40" />}
            >
                <SearchBox
                    size="lg"
                    value={value}
                    onValueChange={setValue}
                    onSubmit={submit}
                    onClear={query ? () => search('') : undefined}
                    loading={loading}
                    aria-label="Zoek setnummer of naam"
                    placeholder="Setnummer of naam"
                    formClassName="mt-5 max-w-xl"
                    submit={
                        <button type="submit" className={cn(buttonClasses({ size: 'lg' }), '-mr-px h-[calc(100%+2px)] shrink-0 rounded-l-none')}>
                            Zoeken
                        </button>
                    }
                />
            </PageHeader>

            <Container className="pb-12 pt-10">
                <h2 className="sr-only">Resultaten</h2>
                <p className="mb-4 text-body text-text" aria-live="polite">
                    <strong className="text-ink tabular-nums">{formatNumber(sets.meta.total)}</strong> {sets.meta.total === 1 ? 'set' : 'sets'}
                    {query && ` voor “${query}”`}
                </p>
                <div className={cn('transition-opacity duration-(--duration-base)', loading && 'pointer-events-none opacity-60')} aria-busy={loading}>
                    {sets.data.length === 0 ? (
                        <EmptyState
                            mascot="ontdekker"
                            title={query ? `Geen sets gevonden voor “${query}”` : 'Geen sets gevonden'}
                            text={query ? 'Controleer het setnummer of zoek op een deel van de naam.' : undefined}
                            action={
                                query ? (
                                    <Button variant="secondary" onClick={() => search('')}>
                                        Bekijk alle sets
                                    </Button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <div className="compartments grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                            {sets.data.map((set) => (
                                <SetCard key={set.id} set={set} />
                            ))}
                        </div>
                    )}
                </div>
                <Pagination pagination={sets} label="Setpagina's" />
            </Container>
        </>
    );
}
