import type { ReactNode } from 'react';

import Container from '@/components/Container';
import Button from '@/components/UI/Button';
import Chip from '@/components/UI/Chip';
import Mascot from '@/components/UI/Mascot';
import { cn } from '@/lib/cn';
import catalog from '@/routes/catalog';
import sets from '@/routes/sets';

import type { HomeTheme } from './types';

function Promo({ title, text, chips, action, figure, className }: { title: string; text: string; chips?: ReactNode; action: ReactNode; figure: ReactNode; className: string }) {
    return (
        <article className={cn('flex items-center gap-6 rounded-xl p-6 sm:p-8', className)}>
            <div className="flex min-w-0 flex-1 flex-col items-start">
                <h2 className="text-h2 text-ink">{title}</h2>
                <p className="mt-2 text-body-lg text-text">{text}</p>
                {chips}
                <div className="mt-4">{action}</div>
            </div>
            {figure}
        </article>
    );
}

/** Two promo tiles: minifigures (with theme chips) and the set finder. */
export default function Promos({ themes }: { themes: HomeTheme[] }) {
    return (
        <section aria-label="Uitgelicht" className="py-14">
            <Container className="grid gap-4 md:grid-cols-2 lg:gap-5">
                <Promo
                    title="Minifiguren"
                    text="Complete figuren voor je collectie, per thema gesorteerd."
                    className="bg-tint"
                    chips={
                        themes.length > 0 && (
                            <ul className="mt-4 flex flex-wrap gap-2">
                                {themes.map((theme) => (
                                    <li key={theme.id}>
                                        <Chip href={catalog.minifigs.url({ query: { themes: [theme.id] } })} className="border-transparent">
                                            {theme.name}
                                        </Chip>
                                    </li>
                                ))}
                            </ul>
                        )
                    }
                    action={
                        <Button as="link" href={catalog.minifigs.url()}>
                            Bekijk minifiguren
                        </Button>
                    }
                    figure={<Mascot name="astronaut" width={348} height={400} decorative className="hidden w-28 shrink-0 sm:block lg:w-32" />}
                />
                <Promo
                    title="Onderdelen per set"
                    text="Zoek een set op nummer of naam en bekijk welke onderdelen erin zitten."
                    className="bg-surface-soft"
                    action={
                        <Button as="link" href={sets.index.url()}>
                            Bekijk sets
                        </Button>
                    }
                    figure={<Mascot name="raket" width={214} height={347} decorative className="-my-4 hidden w-24 shrink-0 sm:block lg:w-28" />}
                />
            </Container>
        </section>
    );
}
