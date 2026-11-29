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
        <section aria-labelledby="basic-parts-title" className="py-14">
            <Container>
                <SectionHeading
                    id="basic-parts-title"
                    eyebrow="Veel besteld"
                    title="Basisonderdelen"
                    lead="De steentjes die in elke bak horen, direct in je mandje."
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
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} defaultQuantity={10} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
