import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Button from '@/components/UI/Button';
import Mascot from '@/components/UI/Mascot';
import { home } from '@/routes';
import catalog from '@/routes/catalog';

const messages: Record<number, [title: string, description: string]> = {
    403: ['Geen toegang', 'Je hebt geen toegang tot deze pagina. Log in met het juiste account of ga terug naar de winkel.'],
    404: ['Pagina niet gevonden', 'Deze pagina bestaat niet meer of het adres klopt niet. Vind je product via de collectie.'],
    410: ['Deze pagina is verlopen', 'Ga terug naar de winkel om verder te gaan.'],
    500: ['Er ging iets mis', 'Probeer het later opnieuw. Je kunt terug naar de winkel.'],
    503: ['Even niet beschikbaar', 'We zijn tijdelijk niet bereikbaar. Probeer het later opnieuw.'],
};

/** Stands alone: an error can happen before the shared props (menu, cart, shop details) exist. */
export default function ErrorPage({ status }: { status: number }) {
    const [title, description] = messages[status] ?? messages[500];

    return (
        <main className="flex min-h-screen flex-col bg-tint px-6 py-6 sm:px-10">
            <Head title={title} />
            <Link href={home()} className="self-start">
                <img src="/images/coco-logo-full.svg" alt="Collect2Connect – naar de homepage" width={174} height={32} className="h-8 w-auto" />
            </Link>
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col-reverse items-center justify-center gap-x-16 gap-y-8 py-10 md:flex-row">
                <div className="max-w-md flex-1">
                    <h1 className="text-h1 text-ink">{title}</h1>
                    <p className="mt-2 text-body-lg text-text">{description}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button as="link" href={home().url} size="lg">
                            Naar de winkel
                        </Button>
                        <Button as="link" href={catalog.search().url} size="lg" variant="secondary">
                            Zoeken
                        </Button>
                    </div>
                    <p className="mt-6 text-body text-text">Foutcode {status}</p>
                </div>
                <Mascot name="ontdekker" width={320} height={320} priority decorative className="w-48 md:w-80" />
            </div>
        </main>
    );
}

ErrorPage.layout = (page: ReactNode) => page;
