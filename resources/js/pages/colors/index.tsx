import { Head, Link } from '@inertiajs/react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { useMemo, useState } from 'react';

import Container from '@/components/Container';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import EmptyState from '@/components/UI/EmptyState';
import Input from '@/components/UI/Input';
import Swatch from '@/components/UI/Swatch';
import { formatNumber } from '@/lib/format';
import { home } from '@/routes';
import catalog from '@/routes/catalog';

type ColorTile = { id: number; name: string; hex: string; is_transparent: boolean; count: number };

const GROUPS: { key: string; title: string; matches: (color: ColorTile) => boolean }[] = [
    { key: 'trans', title: 'Transparant', matches: (color) => color.is_transparent || color.name.toLowerCase().startsWith('trans') },
    { key: 'metal', title: 'Metallic en parelmoer', matches: (color) => /metallic|pearl|chrome|metal|glitter|speckle/i.test(color.name) },
    { key: 'solid', title: 'Effen kleuren', matches: () => true },
];

const DISPLAY_ORDER = ['solid', 'metal', 'trans'];

/** Groups colours (each in the first group it matches) and lists solid colours first. */
function groupColors(colors: ColorTile[]) {
    const remaining = new Set(colors);
    const groups = GROUPS.map((group) => {
        const items = [...remaining].filter(group.matches);
        items.forEach((item) => remaining.delete(item));

        return { ...group, items };
    });

    return groups.filter((group) => group.items.length > 0).sort((a, b) => DISPLAY_ORDER.indexOf(a.key) - DISPLAY_ORDER.indexOf(b.key));
}

export default function ColorsIndex({ colors }: { colors: ColorTile[] }) {
    const [query, setQuery] = useState('');
    const filtered = useMemo(() => colors.filter((color) => color.name.toLowerCase().includes(query.trim().toLowerCase())), [colors, query]);
    const groups = useMemo(() => groupColors(filtered), [filtered]);

    return (
        <>
            <Head title="Kleuren" />
            <section className="bg-tint">
                <Container className="pb-8 pt-4">
                    <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: 'Kleuren' }]} />
                    <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">
                        Kleuren <span className="font-medium text-muted tabular-nums">{formatNumber(colors.length)}</span>
                    </h1>
                    <p className="mt-2 max-w-2xl text-body-lg text-text">Kies een kleur en zie alle onderdelen die we in die kleur op voorraad hebben.</p>
                    <Input
                        type="search"
                        label="Zoek een kleur"
                        hideLabel
                        placeholder="Zoek een kleur, bijv. dark bluish gray"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        leading={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
                        size="lg"
                        className="mt-5 max-w-md"
                    />
                </Container>
            </section>

            <Container className="flex flex-col gap-10 py-10">
                {groups.length === 0 && <EmptyState mascot="ontdekker" title="Geen kleur gevonden" text={`We hebben geen kleur met “${query}” op voorraad.`} />}
                {groups.map((group) => (
                    <section key={group.key} aria-labelledby={`colors-${group.key}`}>
                        <h2 id={`colors-${group.key}`} className="mb-4 text-h3 text-ink">
                            {group.title} <span className="font-medium text-muted">{group.items.length}</span>
                        </h2>
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
                            {group.items.map((color) => (
                                <li key={color.id}>
                                    <Link
                                        href={catalog.parts.url({ query: { colors: [color.id] } })}
                                        className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised"
                                    >
                                        <Swatch color={color} size="lg" />
                                        <span className="min-w-0">
                                            <span className="line-clamp-2 text-body font-semibold text-ink">{color.name}</span>
                                            <span className="text-caption text-muted">{formatNumber(color.count)} onderdelen</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </Container>
        </>
    );
}
