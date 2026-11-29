import { router, usePage } from '@inertiajs/react';
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { PaletteIcon } from '@phosphor-icons/react/dist/csr/Palette';
import { QuestionIcon } from '@phosphor-icons/react/dist/csr/Question';
import { StackIcon } from '@phosphor-icons/react/dist/csr/Stack';
import { TagIcon } from '@phosphor-icons/react/dist/csr/Tag';
import { useEffect, useState, type FormEvent } from 'react';

import Container from '@/components/Container';
import Button from '@/components/UI/Button';
import Chip from '@/components/UI/Chip';
import Input from '@/components/UI/Input';
import Mascot from '@/components/UI/Mascot';
import Popover from '@/components/UI/Popover';
import Stats from '@/components/UI/Stats';
import Tabs from '@/components/UI/Tabs';
import { formatCents, formatNumber } from '@/lib/format';
import catalog from '@/routes/catalog';

import type { HomeStats } from './types';

type SearchMode = 'nummer' | 'naam' | 'kleur' | 'set';

const MODES: { value: SearchMode; label: string; placeholder: string }[] = [
    { value: 'nummer', label: 'Onderdeelnummer', placeholder: 'Bijv. 3001 of 3024' },
    { value: 'naam', label: 'Naam', placeholder: 'Bijv. brick 2 x 4' },
    { value: 'kleur', label: 'Kleur', placeholder: 'Bijv. sand green' },
    { value: 'set', label: 'Setnummer', placeholder: 'Bijv. 6080' },
];

const QUESTIONS = ['dat ene steentje?', 'die blauwe 2x4?', 'een minifiguur?', 'dat laatste stuk?'];

const ROTATE_MS = 3000;

/** Cycles through phrases; stops on the first one when the visitor prefers reduced motion. */
function useRotatingPhrase(phrases: string[], paused: boolean): number {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const timer = window.setInterval(() => setIndex((current) => (current + 1) % phrases.length), ROTATE_MS);

        return () => window.clearInterval(timer);
    }, [paused, phrases.length]);

    return index;
}

/** Home hero: rotating question, search with modes, popular searches, mascot and stock figures. */
export default function Hero({ stats }: { stats: HomeStats }) {
    const { shop } = usePage().props;
    const [mode, setMode] = useState<SearchMode>('nummer');
    const [query, setQuery] = useState('');
    const [paused, setPaused] = useState(false);
    const phrase = useRotatingPhrase(QUESTIONS, paused);
    const active = MODES.find((item) => item.value === mode) ?? MODES[0];

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (query.trim() !== '') {
            router.get(catalog.search.url({ query: { q: query.trim(), mode } }));
        }
    };

    return (
        <section aria-labelledby="hero-title" className="relative bg-tint pb-10 lg:pb-20">
            <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-14">
                <div className="max-w-2xl">
                    <p className="eyebrow mb-2 text-primary">Losse LEGO® onderdelen en minifiguren</p>
                    <h1
                        id="hero-title"
                        className="text-display text-ink"
                        onMouseEnter={() => setPaused(true)}
                        onMouseLeave={() => setPaused(false)}
                    >
                        Op zoek naar{' '}
                        <span className="relative inline-grid text-primary" aria-live="off">
                            {QUESTIONS.map((question, index) => (
                                <span
                                    key={question}
                                    aria-hidden={index !== phrase}
                                    className={
                                        'col-start-1 row-start-1 transition-[opacity,transform] duration-(--duration-slow) ' +
                                        (index === phrase ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0')
                                    }
                                >
                                    {question}
                                </span>
                            ))}
                        </span>
                    </h1>
                    <p className="mt-3 text-body-lg text-text">Zoek op nummer, naam, kleur of set en bestel precies de steentjes die je mist.</p>

                    <form role="search" onSubmit={submit} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className="mt-6 flex flex-col gap-3">
                        <Tabs
                            look="pill"
                            aria-label="Zoeken op"
                            items={MODES.map(({ value, label }) => ({ value, label }))}
                            value={mode}
                            onValueChange={setMode}
                            listClassName="max-w-full overflow-x-auto"
                        />
                        <div className="flex gap-2">
                            <Input
                                type="search"
                                name="q"
                                label={`Zoek op ${active.label.toLowerCase()}`}
                                hideLabel
                                size="lg"
                                placeholder={active.placeholder}
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                leading={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
                                className="flex-1"
                            />
                            <Button type="submit" size="lg">
                                Zoeken
                            </Button>
                        </div>
                    </form>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        {shop.popularSearches.length > 0 && <span className="text-caption font-semibold text-muted">Populair:</span>}
                        {shop.popularSearches.map((term) => (
                            <Chip key={term} href={catalog.search.url({ query: { q: term } })}>
                                {term}
                            </Chip>
                        ))}
                        <Popover
                            title="Waar vind ik het onderdeelnummer?"
                            trigger={
                                <button type="button" className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:text-primary-hover">
                                    <QuestionIcon size={16} aria-hidden="true" />
                                    Waar vind ik het nummer?
                                </button>
                            }
                        >
                            Het nummer staat in reliëf op het steentje zelf, vaak aan de onderkant. Je vindt het ook in de bouwinstructie van je set, achterin bij het onderdelenoverzicht.
                        </Popover>
                    </div>
                </div>

                <Mascot name="duiker" width={320} height={320} priority decorative className="mx-auto hidden w-64 lg:block xl:w-80" />
            </Container>

            <Container className="mt-8 lg:absolute lg:inset-x-0 lg:-bottom-10 lg:mt-0">
                <Stats
                    items={[
                        { icon: <CubeIcon size={20} aria-hidden="true" />, label: 'onderdelen op voorraad', value: formatNumber(stats.pieces) },
                        { icon: <StackIcon size={20} aria-hidden="true" />, label: 'categorieën', value: formatNumber(stats.categories) },
                        { icon: <PaletteIcon size={20} aria-hidden="true" />, label: 'kleuren', value: formatNumber(stats.colors) },
                        { icon: <TagIcon size={20} aria-hidden="true" />, label: 'per stuk', value: `vanaf ${formatCents(stats.lowest_price)}` },
                    ]}
                />
            </Container>
        </section>
    );
}
