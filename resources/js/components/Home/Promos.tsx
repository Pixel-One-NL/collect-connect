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
        <article className={cn('flex justify-between gap-6 overflow-hidden rounded-md px-6 sm:px-8', className)}>
            <div className="flex min-w-0 flex-1 flex-col items-start py-6 sm:py-8">
                <h2 className="text-h2 text-ink">{title}</h2>
                <p className="mt-1 text-body-lg text-text">{text}</p>
                {chips}
                <div className="mt-auto pt-6">{action}</div>
            </div>
            {figure}
        </article>
    );
}

/** Two promo tiles: minifigures (with theme links) and the set finder. */
export default function Promos({ themes }: { themes: HomeTheme[] }) {
    return (
        <section aria-label="Uitgelicht" className="py-12 lg:py-16">
            <Container className="grid gap-4 lg:grid-cols-2">
                <Promo
                    title="Minifiguren"
                    text="Complete figuren voor je collectie, per thema gesorteerd."
                    className="bg-tint"
                    chips={
                        themes.length > 0 && (
                            <ul className="mt-4 flex flex-wrap gap-2">
                                {themes.map((theme) => (
                                    <li key={theme.id}>
                                        <Chip href={catalog.minifigs.url({ query: { themes: [theme.id] } })}>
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
                    figure={<Mascot name="astronaut" width={348} height={400} decorative className="hidden w-44 shrink-0 self-end sm:block xl:w-52" />}
                />
                <Promo
                    title="Onderdelen per set"
                    text="Zoek een set op nummer of naam en bekijk welke onderdelen erin zitten."
                    className="bg-tint"
                    action={
                        <Button as="link" href={sets.index.url()}>
                            Bekijk sets
                        </Button>
                    }
                    figure={<Mascot name="raket" width={214} height={347} decorative className="hidden w-32 shrink-0 self-end sm:block xl:w-40" />}
                />
            </Container>
        </section>
    );
}
