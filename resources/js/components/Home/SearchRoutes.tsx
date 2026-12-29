import { Link } from '@inertiajs/react';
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
        icon: <HashIcon size={28} aria-hidden="true" />,
    },
    {
        title: 'Ik zoek een soort steen',
        text: 'Blader door bricks, plates, tiles, Technic en meer, gegroepeerd per type.',
        cta: 'Bekijk categorieën',
        href: catalog.parts.url(),
        icon: <CubeIcon size={28} aria-hidden="true" />,
    },
    {
        title: 'Ik zoek een bepaalde kleur',
        text: 'Alle onderdelen in één kleur bij elkaar, van Red tot Sand Green.',
        cta: 'Shop op kleur',
        href: '#shop-op-kleur',
        icon: <PaletteIcon size={28} aria-hidden="true" />,
    },
    {
        title: 'Ik wil mijn set compleet maken',
        text: 'Zoek je set op en zie welke onderdelen en minifiguren beschikbaar zijn.',
        cta: 'Zoek je set',
        href: '#set-compleet',
        icon: <ClipboardTextIcon size={28} aria-hidden="true" />,
    },
];

/** "Hoe wil je zoeken?" routes as four compartments, stacked on phones. */
export default function SearchRoutes() {
    return (
        <section aria-labelledby="search-routes-title" className="pt-12 lg:pt-16">
            <Container>
                <SectionHeading id="search-routes-title" title="Hoe wil je zoeken?" lead="Kies de manier die past bij wat je al weet." />
                <ul className="compartments grid sm:grid-cols-2 lg:grid-cols-4">
                    {ROUTES.map((route) => (
                        <li key={route.title} className="relative border border-line transition-colors duration-(--duration-fast) focus-within:z-10 hover:z-10 hover:border-primary">
                            <Link href={route.href} className="group flex h-full gap-4 p-4 sm:flex-col sm:gap-3 sm:p-6">
                                <IconTile>{route.icon}</IconTile>
                                <span className="flex flex-1 flex-col items-start gap-1">
                                    <span className="text-h3 text-ink">{route.title}</span>
                                    <span className="text-body text-text">{route.text}</span>
                                    <span className="mt-auto pt-2 text-body font-semibold text-primary underline underline-offset-4 group-hover:text-primary-hover">{route.cta}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
