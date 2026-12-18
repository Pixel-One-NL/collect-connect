import { Link } from '@inertiajs/react';

import type { Product } from '@/types';

const linkClasses = 'text-primary hover:underline';

/** Definition list of part attributes. */
export default function Specs({ product, setCount }: { product: Product; setCount?: number }) {
    const rows = product.attributes.filter((attribute) => attribute.label !== 'Voorraad' && attribute.label !== 'Type');

    const value = (label: string, text: string | number) => {
        if (label === 'Rebrickable') {
            return (
                <a href={`https://rebrickable.com/parts/${text}/`} target="_blank" rel="noopener noreferrer" className={linkClasses}>
                    {text}
                </a>
            );
        }

        if (label === 'Categorie' && product.category_link) {
            return (
                <Link href={product.category_link.url} className={linkClasses}>
                    {text}
                </Link>
            );
        }

        return text;
    };

    return (
        <section aria-labelledby="specs-heading" className="max-md:rounded-lg max-md:border max-md:border-line max-md:px-4 max-md:py-3">
            <h2 id="specs-heading" className="sr-only">
                Specificaties
            </h2>
            <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-body">
                {rows.map((attribute) => (
                    <div key={attribute.label} className="contents">
                        <dt className="text-muted">{attribute.label}</dt>
                        <dd className="font-semibold text-ink">{value(attribute.label, attribute.value)}</dd>
                    </div>
                ))}
                {setCount !== undefined && setCount > 0 && (
                    <div className="contents">
                        <dt className="text-muted">Komt voor in</dt>
                        <dd className="font-semibold text-ink">
                            <a href="#sets" className={linkClasses}>
                                {setCount} {setCount === 1 ? 'set' : 'sets'}
                            </a>
                        </dd>
                    </div>
                )}
            </dl>
        </section>
    );
}
