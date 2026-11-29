import { Link } from '@inertiajs/react';

import Container from '@/components/Container';
import { LinkArrow } from '@/components/UI/SectionHeading';
import Chip from '@/components/UI/Chip';
import Mascot from '@/components/UI/Mascot';
import catalog from '@/routes/catalog';
import sets from '@/routes/sets';

import type { HomeTheme } from './types';

/** Two promo tiles: minifigures (with theme chips) and the set finder. */
export default function Promos({ themes }: { themes: HomeTheme[] }) {
    return (
        <section aria-label="Uitgelicht" className="py-14">
            <Container className="grid gap-4 md:grid-cols-2">
                <article className="relative flex flex-col overflow-hidden rounded-xl bg-ink p-7 text-white shadow-raised">
                    <p className="eyebrow mb-1 text-accent">Minifiguren</p>
                    <h2 className="text-h2 text-white">
                        <Link href={catalog.minifigs.url()} className="hover:underline">
                            Personages voor je collectie
                        </Link>
                    </h2>
                    <p className="mt-2 max-w-sm text-body-lg text-on-dark-muted">Complete minifiguren, per thema gesorteerd.</p>
                    {themes.length > 0 && (
                        <ul className="relative z-10 mt-5 flex max-w-sm flex-wrap gap-2">
                            {themes.map((theme) => (
                                <li key={theme.id}>
                                    <Chip href={catalog.minifigs.url({ query: { themes: [theme.id] } })}>{theme.name}</Chip>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Mascot name="astronaut" width={200} height={200} decorative className="absolute -right-4 -bottom-6 w-40 opacity-90 sm:w-48" />
                </article>
                <article className="relative flex flex-col overflow-hidden rounded-xl bg-tint p-7 shadow-card">
                    <p className="eyebrow mb-1 text-primary">Sets</p>
                    <h2 className="text-h2 text-ink">
                        <Link href={sets.index.url()} className="hover:underline">
                            Ontdek sets
                        </Link>
                    </h2>
                    <p className="mt-2 max-w-sm text-body-lg text-text">Bekijk per set welke onderdelen en minifiguren we hebben.</p>
                    <LinkArrow href={sets.index.url()} className="relative z-10 mt-5">
                        Naar alle sets
                    </LinkArrow>
                    <Mascot name="raket" width={200} height={200} decorative className="absolute -right-2 -bottom-4 w-36 sm:w-44" />
                </article>
            </Container>
        </section>
    );
}
