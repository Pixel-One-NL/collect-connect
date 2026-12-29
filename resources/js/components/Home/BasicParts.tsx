import { Link } from '@inertiajs/react';

import Container from '@/components/Container';
import ProductCard from '@/components/Shop/Products/ProductCard';
import SectionHeading from '@/components/UI/SectionHeading';
import catalog from '@/routes/catalog';
import type { Product } from '@/types';

import type { HomeCategory } from './types';

/** The most-ordered parts with a quick add, then links to the largest categories. */
export default function BasicParts({ products, categories }: { products: Product[]; categories: HomeCategory[] }) {
    if (products.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="basic-parts-title" className="pt-12 lg:pt-16">
            <Container>
                <SectionHeading id="basic-parts-title" title="Basisonderdelen, ruim op voorraad" lead="Kies je aantal en zet ze direct in je mandje." href={catalog.parts.url()} linkLabel="Alle onderdelen" />
                {/* Phones: a swipeable row. */}
                <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0">
                    <div className="compartments flex w-max sm:grid sm:w-auto sm:grid-cols-3 xl:grid-cols-6">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} defaultQuantity={10} className="w-44 shrink-0 sm:w-auto" />
                        ))}
                    </div>
                </div>
                {categories.length > 0 && (
                    <p className="mt-6 text-body-lg text-text">
                        <strong className="font-semibold text-ink">Veel onderdelen in:</strong>{' '}
                        {categories.map((category, index) => (
                            <span key={category.id}>
                                {index > 0 && ', '}
                                <Link href={category.url} className="text-ink underline underline-offset-4 hover:text-primary">
                                    {category.name}
                                </Link>
                            </span>
                        ))}
                    </p>
                )}
            </Container>
        </section>
    );
}
