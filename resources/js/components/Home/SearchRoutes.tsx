import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { HashIcon } from '@phosphor-icons/react/dist/csr/Hash';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { PaletteIcon } from '@phosphor-icons/react/dist/csr/Palette';
import { UserIcon } from '@phosphor-icons/react/dist/csr/User';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import IconTile from '@/components/UI/IconTile';
import SectionHeading from '@/components/UI/SectionHeading';
import catalog from '@/routes/catalog';
import sets from '@/routes/sets';

type SearchRoute = { title: string; text: string; href: string; icon: ReactNode };

const ROUTES: SearchRoute[] = [
    { title: 'Op onderdeelnummer', text: 'Weet je het nummer? Dan heb je hem zo gevonden.', href: catalog.parts.url(), icon: <HashIcon size={22} aria-hidden="true" /> },
    { title: 'Op kleur', text: 'Blader door alle onderdelen in één kleur.', href: '#shop-op-kleur', icon: <PaletteIcon size={22} aria-hidden="true" /> },
    { title: 'Op set', text: 'Zoek je set en vul aan wat er mist.', href: sets.index.url(), icon: <PackageIcon size={22} aria-hidden="true" /> },
    { title: 'Minifiguren', text: 'Complete figuren, per thema.', href: catalog.minifigs.url(), icon: <UserIcon size={22} aria-hidden="true" /> },
];

/** "Hoe wil je zoeken?" route cards. */
export default function SearchRoutes() {
    return (
        <section aria-labelledby="search-routes-title" className="pt-14 lg:pt-24">
            <Container>
            <SectionHeading id="search-routes-title" eyebrow="Zoeken" title="Hoe wil je zoeken?" />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {ROUTES.map((route) => (
                    <li key={route.title}>
                        <Link
                            href={route.href}
                            className="group flex h-full flex-col gap-3 rounded-lg border border-line bg-surface p-5 shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised"
                        >
                            <IconTile>{route.icon}</IconTile>
                            <span className="text-h4 text-ink">{route.title}</span>
                            <span className="text-body text-text">{route.text}</span>
                            <span className="mt-auto inline-flex items-center gap-1 text-caption font-semibold text-primary">
                                Start
                                <ArrowRightIcon size={14} aria-hidden="true" className="transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            </Container>
        </section>
    );
}
