import { Link } from '@inertiajs/react';

import Container from '@/components/Container';
import SectionHeading from '@/components/UI/SectionHeading';
import Swatch from '@/components/UI/Swatch';
import catalog from '@/routes/catalog';

import type { HomeColor } from './types';

/** Colour tiles linking to the parts listing filtered on that colour. */
export default function ShopByColor({ colors }: { colors: HomeColor[] }) {
    if (colors.length === 0) {
        return null;
    }

    return (
        <section id="shop-op-kleur" aria-labelledby="shop-by-color-title" className="scroll-mt-24 py-14">
            <Container>
                <SectionHeading id="shop-by-color-title" eyebrow="Kleuren" title="Shop op kleur" lead="Onze kleuren met de meeste onderdelen op voorraad." />
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                    {colors.map((color) => (
                        <li key={color.id}>
                            <Link
                                href={catalog.parts.url({ query: { colors: [color.id] } })}
                                className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised"
                            >
                                <Swatch color={color} size="md" className="transition-transform duration-(--duration-base) group-hover:scale-[1.02]" />
                                <span className="line-clamp-2 text-caption font-semibold text-ink">{color.name}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
