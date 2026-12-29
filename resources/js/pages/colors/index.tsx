import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { useMemo, useState } from 'react';

import Container from '@/components/Container';
import PageHeader from '@/components/Layout/PageHeader';
import ColorTile, { type ColorTileData } from '@/components/Shop/ColorTile';
import EmptyState from '@/components/UI/EmptyState';
import Input from '@/components/UI/Input';
import Mascot from '@/components/UI/Mascot';
import { formatNumber } from '@/lib/format';
import { home } from '@/routes';

const GROUPS: { key: string; title: string; matches: (color: ColorTileData) => boolean }[] = [
    { key: 'trans', title: 'Transparant', matches: (color) => color.is_transparent || /\btrans-/i.test(color.name) },
    { key: 'metal', title: 'Metallic en parelmoer', matches: (color) => /metallic|pearl|chrome|metal|glitter|speckle/i.test(color.name) },
    { key: 'solid', title: 'Effen kleuren', matches: () => true },
];

const DISPLAY_ORDER = ['solid', 'metal', 'trans'];

/** Groups colours (each in the first group it matches) and lists solid colours first. */
function groupColors(colors: ColorTileData[]) {
    const remaining = new Set(colors);
    const groups = GROUPS.map((group) => {
        const items = [...remaining].filter(group.matches);
        items.forEach((item) => remaining.delete(item));

        return { ...group, items };
    });

    return groups.filter((group) => group.items.length > 0).sort((a, b) => DISPLAY_ORDER.indexOf(a.key) - DISPLAY_ORDER.indexOf(b.key));
}

export default function ColorsIndex({ colors }: { colors: ColorTileData[] }) {
    const [query, setQuery] = useState('');
    const filtered = useMemo(() => colors.filter((color) => color.name.toLowerCase().includes(query.trim().toLowerCase())), [colors, query]);
    const groups = useMemo(() => groupColors(filtered), [filtered]);

    return (
        <>
            <PageHeader
                breadcrumbs={[{ label: 'Home', href: home.url() }, { label: 'Kleuren' }]}
                title={
                    <>
                        Kleuren <span className="font-normal text-muted tabular-nums">{formatNumber(colors.length)}</span>
                    </>
                }
                lead="Kies een kleur en zie alle onderdelen die we in die kleur op voorraad hebben."
                figure={<Mascot name="duiker" width={656} height={720} priority decorative className="-mb-8 hidden w-36 shrink-0 md:block lg:w-40" />}
            >
                <Input
                    type="search"
                    label="Zoek een kleur"
                    hideLabel
                    placeholder="Zoek een kleur, bijv. dark bluish gray"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    leading={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
                    size="lg"
                    className="mt-5 max-w-xl"
                />
            </PageHeader>

            <Container className="flex flex-col gap-14 pb-12 pt-8">
                {groups.length === 0 && <EmptyState mascot="ontdekker" title="Geen kleur gevonden" text={`We hebben geen kleur met “${query}” op voorraad.`} />}
                {groups.map((group) => (
                    <section key={group.key} aria-labelledby={`colors-${group.key}`}>
                        <h2 id={`colors-${group.key}`} className="mb-4 text-h2 text-ink">
                            {group.title} <span className="font-normal text-muted">{group.items.length}</span>
                        </h2>
                        <ul className="compartments grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                            {group.items.map((color) => (
                                <ColorTile key={color.id} color={color} layout="row" />
                            ))}
                        </ul>
                    </section>
                ))}
            </Container>
        </>
    );
}
