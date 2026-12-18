import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { ClipboardTextIcon } from '@phosphor-icons/react/dist/csr/ClipboardText';
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { HashIcon } from '@phosphor-icons/react/dist/csr/Hash';
import { PaletteIcon } from '@phosphor-icons/react/dist/csr/Palette';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import IconTile from '@/components/UI/IconTile';
import SectionHeading from '@/components/UI/SectionHeading';
import catalog from '@/routes/catalog';

type SearchRoute = { title: string; text: string; cta: string; href: string; icon: ReactNode };

const ROUTES: SearchRoute[] = [
    {
        title: 'Ik weet het onderdeelnummer',
        text: 'Typ het nummer, kies kleur en aantal. De snelste route als je weet wat je zoekt.',
        cta: 'Zoek op nummer',
        href: catalog.parts.url(),
        icon: <HashIcon size={24} aria-hidden="true" />,
    },
    {
        title: 'Ik zoek een soort steen',
        text: 'Blader door bricks, plates, tiles, Technic en meer, gegroepeerd per type.',
        cta: 'Bekijk categorieën',
        href: catalog.parts.url(),
        icon: <CubeIcon size={24} aria-hidden="true" />,
    },
    {
        title: 'Ik zoek een bepaalde kleur',
        text: 'Alle onderdelen in één kleur bij elkaar, van Red tot Sand Green.',
        cta: 'Shop op kleur',
        href: '#shop-op-kleur',
        icon: <PaletteIcon size={24} aria-hidden="true" />,
    },
    {
        title: 'Ik wil mijn set compleet maken',
        text: 'Zoek je set op en zie welke onderdelen en minifiguren beschikbaar zijn.',
        cta: 'Zoek je set',
        href: '#set-compleet',
        icon: <ClipboardTextIcon size={24} aria-hidden="true" />,
    },
];

/** "Hoe wil je zoeken?" route cards: a grid on desktop, compact rows on phones. */
export default function SearchRoutes() {
    return (
        <section aria-labelledby="search-routes-title" className="py-14">
            <Container>
                <SectionHeading id="search-routes-title" eyebrow="Zoeken" title="Hoe wil je zoeken?" lead="Kies de manier die past bij wat je al weet." />
                <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                    {ROUTES.map((route) => (
                        <li key={route.title}>
                            <Link
                                href={route.href}
                                className="group flex h-full items-center gap-3.5 rounded-lg border border-line bg-surface p-4 shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-accent hover:shadow-raised sm:flex-col sm:items-start sm:gap-3 sm:p-6"
                            >
                                <IconTile className="size-11 sm:size-12">{route.icon}</IconTile>
                                <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-none sm:gap-2">
                                    <span className="text-h4 text-ink sm:text-h3">{route.title}</span>
                                    <span className="text-body text-muted">{route.text}</span>
                                </span>
                                <span className="mt-auto hidden items-center gap-1.5 pt-2 text-body font-semibold text-primary sm:inline-flex">
                                    {route.cta}
                                    <ArrowRightIcon size={16} aria-hidden="true" className="transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" />
                                </span>
                                <CaretRightIcon size={18} aria-hidden="true" className="shrink-0 text-muted sm:hidden" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
