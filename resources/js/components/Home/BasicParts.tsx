import Container from '@/components/Container';
import Chip from '@/components/UI/Chip';
import ProductCard from '@/components/Shop/Products/ProductCard';
import SectionHeading from '@/components/UI/SectionHeading';
import catalog from '@/routes/catalog';
import type { Product } from '@/types';

import type { HomeCategory } from './types';

/** "Basisonderdelen": the most-ordered parts with a quick add. */
export default function BasicParts({ products, categories }: { products: Product[]; categories: HomeCategory[] }) {
    if (products.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="basic-parts-title" className="border-y border-line-soft bg-surface-soft py-14">
            <Container>
                <SectionHeading
                    id="basic-parts-title"
                    eyebrow="Direct leverbaar"
                    title="Basisonderdelen, ruim op voorraad"
                    lead="Kies je aantal en zet ze direct in je mandje."
                    href={catalog.parts.url()}
                    linkLabel="Alle onderdelen"
                />
                {categories.length > 0 && (
                    <ul aria-label="Populaire categorieën" className="-mt-2 mb-6 flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <li key={category.id}>
                                <Chip href={category.url}>{category.name}</Chip>
                            </li>
                        ))}
                    </ul>
                )}
                {/* Phones: a swipeable rail. From `xl`: one row of five. */}
                <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 xl:grid-cols-5 xl:[&>*:nth-child(n+6)]:hidden">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} defaultQuantity={10} className="w-44 shrink-0 snap-start sm:w-auto" />
                    ))}
                </div>
            </Container>
        </section>
    );
}
