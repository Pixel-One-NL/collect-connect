import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';

import Container from '@/components/Container';
import { SearchBox } from '@/components/Navigation/HeaderSearch';
import { buttonClasses } from '@/components/UI/Button';
import Mascot from '@/components/UI/Mascot';
import Popover from '@/components/UI/Popover';
import Tabs from '@/components/UI/Tabs';
import { cn } from '@/lib/cn';
import catalog from '@/routes/catalog';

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
 * Cycles through phrases and remembers the one that just left, so it can roll out.
 * Does not advance on its own when the visitor prefers reduced motion.
 */
function useRotatingPhrase(count: number, paused: boolean): { current: number; previous: number | null; show: (index: number) => void } {
    const [{ current, previous }, setPhrase] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });

    const show = (index: number) => setPhrase((phrase) => (index === phrase.current ? phrase : { current: index, previous: phrase.current }));

    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const timer = window.setTimeout(() => show((current + 1) % count), ROTATE_MS);

        return () => window.clearTimeout(timer);
    }, [paused, current, count]);

    return { current, previous, show };
}

/** Home hero: sliding question, search with modes and the diver. */
export default function Hero() {
    const { shop } = usePage().props;
    const [mode, setMode] = useState<SearchMode>('nummer');
    const [query, setQuery] = useState('');
    const [paused, setPaused] = useState(false);
    const [stopped, setStopped] = useState(false);
    const phrase = useRotatingPhrase(QUESTIONS.length, paused || stopped);
    const active = MODES.find((item) => item.value === mode) ?? MODES[0];

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (query.trim() !== '') {
            router.get(catalog.search.url({ query: { q: query.trim(), mode } }));
        }
    };

    return (
        <section aria-labelledby="hero-title" className="overflow-hidden bg-tint">
            <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 py-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:py-6">
                <div className="max-w-2xl">
                    <h1 id="hero-title" className="text-display text-ink" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                        {/* All questions share one grid cell, so the heading keeps its height. The padding leaves room for descenders. */}
                        <span className="-mb-[0.15em] grid overflow-hidden pb-[0.15em] text-primary">
                            {QUESTIONS.map((question, index) => (
                                <span
                                    key={question}
                                    aria-hidden={index !== phrase.current}
                                    className={cn(
                                        'col-start-1 row-start-1',
                                        // Tailwind moves with the `translate` property, so that is what has to transition.
                                        (index === phrase.current || index === phrase.previous) && 'transition-[translate] duration-600',
                                        index === phrase.current ? 'translate-y-0' : index === phrase.previous ? '-translate-y-[125%]' : 'translate-y-[125%]',
                                    )}
                                >
                                    {question}
                                </span>
                            ))}
                        </span>
                        <span className="block text-balance">Grote kans dat wij ’m hebben.</span>
                    </h1>

                    {/* Picking a question also stops the sliding (WCAG 2.2.2). */}
                    <div role="group" aria-label="Kies een kopregel" className="mt-3 -ml-1 flex">
                        {QUESTIONS.map((question, index) => (
                            <button
                                key={question}
                                type="button"
                                aria-pressed={index === phrase.current}
                                aria-label={question}
                                onClick={() => {
                                    setStopped(true);
                                    phrase.show(index);
                                }}
                                className="group flex h-6 w-8 cursor-pointer items-center justify-center"
                            >
                                <span className="block h-1 w-6 rounded-sm bg-line-strong transition-colors duration-(--duration-base) group-hover:bg-primary group-aria-pressed:bg-primary" />
                            </button>
                        ))}
                    </div>
                    <p className="mt-3 max-w-xl text-body-lg text-text">
                        Zoek op onderdeelnummer, naam, kleur of set en bestel precies wat je nodig hebt. Je ziet direct prijs en voorraad.
                    </p>

                    <div onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
                        <Tabs
                            aria-label="Zoeken op"
                            items={MODES.map(({ value, label }) => ({ value, label }))}
                            value={mode}
                            onValueChange={setMode}
                            className="mt-8 max-w-xl"
                            listClassName="overflow-x-auto border-transparent [scrollbar-width:none]"
                        />
                        <SearchBox
                            size="lg"
                            value={query}
                            onValueChange={setQuery}
                            onSubmit={submit}
                            aria-label={`Zoek op ${active.label.toLowerCase()}`}
                            placeholder={active.placeholder}
                            formClassName="mt-2 max-w-xl"
                            submit={
                                <button type="submit" className={cn(buttonClasses({ size: 'lg' }), '-mr-px h-[calc(100%+2px)] shrink-0 rounded-l-none')}>
                                    Zoeken
                                </button>
                            }
                        />
                    </div>
                    {shop.popularSearches.length > 0 && (
                        <p className="mt-3 text-body text-text">
                            Vaak gezocht:{' '}
                            {shop.popularSearches.map((term, index) => (
                                <span key={term}>
                                    {index > 0 && ', '}
                                    <Link href={catalog.search.url({ query: { q: term } })} className="text-ink underline underline-offset-2 hover:text-primary">
                                        {term}
                                    </Link>
                                </span>
                            ))}
                        </p>
                    )}
                    <Popover
                        title="Waar vind ik het onderdeelnummer?"
                        trigger={
                            <button type="button" className="mt-2 cursor-pointer text-body text-ink underline underline-offset-2 hover:text-primary">
                                Waar vind ik het onderdeelnummer?
                            </button>
                        }
                    >
                        Het nummer staat in reliëf op het steentje zelf, vaak aan de onderkant. Je vindt het ook in de bouwinstructie van je set, achterin bij het onderdelenoverzicht.
                    </Popover>
                </div>

                <Mascot name="duiker" width={656} height={720} priority decorative className="hidden w-96 lg:block xl:w-[33rem]" />
            </Container>
        </section>
    );
}
