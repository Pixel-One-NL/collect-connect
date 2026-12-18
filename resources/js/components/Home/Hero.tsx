import { Link, router, usePage } from '@inertiajs/react';
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { PaletteIcon } from '@phosphor-icons/react/dist/csr/Palette';
import { StackIcon } from '@phosphor-icons/react/dist/csr/Stack';
import { TagIcon } from '@phosphor-icons/react/dist/csr/Tag';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import Container from '@/components/Container';
import { SearchBox } from '@/components/Navigation/HeaderSearch';
import { buttonClasses } from '@/components/UI/Button';
import Mascot from '@/components/UI/Mascot';
import Popover from '@/components/UI/Popover';
import Stats from '@/components/UI/Stats';
import Tabs from '@/components/UI/Tabs';
import { cn } from '@/lib/cn';
import { formatCents, formatNumber } from '@/lib/format';
import catalog from '@/routes/catalog';

import type { HomeStats } from './types';

type SearchMode = 'nummer' | 'naam' | 'kleur' | 'set';

const MODES: { value: SearchMode; label: string; placeholder: string }[] = [
    { value: 'nummer', label: 'Onderdeelnummer', placeholder: 'Bijv. 3001 of element-ID 300121' },
    { value: 'naam', label: 'Naam', placeholder: 'Bijv. brick 2 x 4' },
    { value: 'kleur', label: 'Kleur', placeholder: 'Bijv. sand green' },
    { value: 'set', label: 'Setnummer', placeholder: 'Bijv. 6080' },
];

const QUESTIONS = ['Mis je een steentje?', 'Zoek je een set?', 'Zoek je een minifiguur?', 'Zoek je een kleur?', 'Zoek je Technic-delen?', 'Zoek je een cadeau?'];

const ROTATE_MS = 3600;

/**
 * Cycles through phrases and remembers the one that just left, so it can slide out.
 * Does not advance on its own when the visitor prefers reduced motion.
 */
function useRotatingPhrase(count: number, paused: boolean): { current: number; previous: number | null; show: (index: number) => void } {
    const [current, setCurrent] = useState(0);
    const previous = useRef<number | null>(null);

    const show = (index: number) =>
        setCurrent((active) => {
            if (index !== active) {
                previous.current = active;
            }

            return index;
        });

    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const timer = window.setTimeout(() => show((current + 1) % count), ROTATE_MS);

        return () => window.clearTimeout(timer);
    }, [paused, current, count]);

    return { current, previous: previous.current, show };
}

/** Home hero: rotating question, search card with modes, mascot and stock figures. */
export default function Hero({ stats }: { stats: HomeStats }) {
    const { shop } = usePage().props;
    const [mode, setMode] = useState<SearchMode>('nummer');
    const [query, setQuery] = useState('');
    const [paused, setPaused] = useState(false);
    const phrase = useRotatingPhrase(QUESTIONS.length, paused);
    const active = MODES.find((item) => item.value === mode) ?? MODES[0];

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (query.trim() !== '') {
            router.get(catalog.search.url({ query: { q: query.trim(), mode } }));
        }
    };

    return (
        <section aria-labelledby="hero-title" className="bg-tint">
            <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-6 py-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:py-14">
                <div className="max-w-2xl">
                    <p className="eyebrow mb-2 text-primary">Losse LEGO® onderdelen, per stuk</p>
                    <h1 id="hero-title" className="text-h2 text-ink min-[400px]:text-h1 sm:text-display" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                        <span className="grid overflow-hidden text-primary">
                            {QUESTIONS.map((question, index) => (
                                <span
                                    key={question}
                                    aria-hidden={index !== phrase.current}
                                    className={cn(
                                        'col-start-1 row-start-1',
                                        index === phrase.current && 'translate-y-0 opacity-100 transition-[opacity,transform] duration-700',
                                        index !== phrase.current && index === phrase.previous && '-translate-y-3/4 opacity-0 transition-[opacity,transform] duration-500',
                                        index !== phrase.current && index !== phrase.previous && 'translate-y-3/4 opacity-0',
                                    )}
                                >
                                    {question}
                                </span>
                            ))}
                        </span>
                        <span className="block">Grote kans dat wij ’m hebben.</span>
                    </h1>

                    <div role="group" aria-label="Kies een kopregel" className="mt-2 -ml-2 flex">
                        {QUESTIONS.map((question, index) => (
                            <button
                                key={question}
                                type="button"
                                aria-pressed={index === phrase.current}
                                aria-label={question}
                                onClick={() => phrase.show(index)}
                                className="group flex size-7 cursor-pointer items-center justify-center"
                            >
                                <span className="block h-2 w-2 rounded-full bg-primary/25 transition-[width,background-color] duration-(--duration-base) group-hover:bg-primary/60 group-aria-pressed:w-5 group-aria-pressed:bg-primary" />
                            </button>
                        ))}
                    </div>

                    <p className="mt-3 max-w-xl text-body-lg text-text">
                        Zoek op onderdeelnummer, naam, kleur of set en bestel precies wat je nodig hebt. Je ziet direct prijs en voorraad.
                    </p>

                    <div onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className="mt-6 flex max-w-xl flex-col gap-3 rounded-xl bg-surface p-4 shadow-float">
                        <Tabs
                            look="pill"
                            aria-label="Zoeken op"
                            items={MODES.map(({ value, label }) => ({ value, label }))}
                            value={mode}
                            onValueChange={setMode}
                            listClassName="max-w-full overflow-x-auto bg-surface-soft shadow-none"
                        />
                        <SearchBox
                            size="lg"
                            value={query}
                            onValueChange={setQuery}
                            onSubmit={submit}
                            aria-label={`Zoek op ${active.label.toLowerCase()}`}
                            placeholder={active.placeholder}
                            submit={
                                <button type="submit" className={cn(buttonClasses({ size: 'lg' }), '-mr-px h-[calc(100%+2px)] shrink-0 rounded-l-none')}>
                                    Zoeken
                                </button>
                            }
                        />
                        {shop.popularSearches.length > 0 && (
                            <p className="text-body text-muted">
                                Vaak gezocht:{' '}
                                {shop.popularSearches.map((term, index) => (
                                    <span key={term}>
                                        {index > 0 && ', '}
                                        <Link href={catalog.search.url({ query: { q: term } })} className="text-text underline decoration-line-strong underline-offset-2 hover:text-primary">
                                            {term}
                                        </Link>
                                    </span>
                                ))}
                            </p>
                        )}
                    </div>

                    <Popover
                        title="Waar vind ik het onderdeelnummer?"
                        trigger={
                            <button type="button" className="mt-4 cursor-pointer text-body font-medium text-primary underline-offset-4 hover:text-primary-hover hover:underline">
                                Waar vind ik het onderdeelnummer?
                            </button>
                        }
                    >
                        Het nummer staat in reliëf op het steentje zelf, vaak aan de onderkant. Je vindt het ook in de bouwinstructie van je set, achterin bij het onderdelenoverzicht.
                    </Popover>
                </div>

                <Mascot name="duiker" width={656} height={720} priority decorative className="mx-auto -my-4 hidden w-80 lg:block xl:w-[28rem]" />
            </Container>

            <Container className="pb-10 lg:pb-14">
                <Stats
                    items={[
                        { icon: <CubeIcon size={24} aria-hidden="true" />, label: 'onderdelen op voorraad', value: formatNumber(stats.pieces) },
                        { icon: <StackIcon size={24} aria-hidden="true" />, label: 'categorieën', value: formatNumber(stats.categories) },
                        { icon: <PaletteIcon size={24} aria-hidden="true" />, label: 'kleuren', value: formatNumber(stats.colors) },
                        { icon: <TagIcon size={24} aria-hidden="true" />, label: 'laagste prijs per stuk', value: formatCents(stats.lowest_price) },
                    ]}
                />
            </Container>
        </section>
    );
}
