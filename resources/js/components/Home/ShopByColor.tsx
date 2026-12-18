import { Link } from '@inertiajs/react';

import Container from '@/components/Container';
import SectionHeading from '@/components/UI/SectionHeading';
import { swatchStyle } from '@/components/UI/Swatch';
import catalog from '@/routes/catalog';
import colorRoutes from '@/routes/colors';

import type { HomeColor } from './types';

/** Colour tiles linking to the parts listing filtered on that colour. */
export default function ShopByColor({ colors }: { colors: HomeColor[] }) {
    if (colors.length === 0) {
        return null;
    }

    return (
        <section id="shop-op-kleur" aria-labelledby="shop-by-color-title" className="scroll-mt-24 py-14">
            <Container>
                <SectionHeading
                    id="shop-by-color-title"
                    eyebrow="Kleuren"
                    title="Shop op kleur"
                    lead="Alle onderdelen in één kleur bij elkaar, ideaal voor je eigen ontwerp."
                    href={colorRoutes.index.url()}
                    linkLabel="Alle kleuren"
                />
                <ul className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-5 sm:gap-x-5 lg:grid-cols-8">
                    {colors.map((color) => (
                        <li key={color.id} className="min-w-0">
                            <Link href={catalog.parts.url({ query: { colors: [color.id] } })} className="group flex flex-col items-center gap-2 rounded-lg outline-offset-4">
                                <span
                                    aria-hidden="true"
                                    style={swatchStyle(color)}
                                    className="aspect-square w-full rounded-xl ring-1 ring-ink/15 ring-inset transition-shadow duration-(--duration-fast) group-hover:shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-primary)]"
                                />
                                <span className="w-full truncate text-center text-caption font-medium text-text group-hover:text-ink">{color.name}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
