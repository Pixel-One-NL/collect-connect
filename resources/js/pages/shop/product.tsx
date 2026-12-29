import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import Container from '@/components/Container';
import ProductCard from '@/components/Shop/Products/ProductCard';
import ProductImage from '@/components/Shop/Products/ProductImage';
import BulkColorTable from '@/components/Shop/Product/BulkColorTable';
import BuyBox, { defaultQuantity } from '@/components/Shop/Product/BuyBox';
import ProductSafety, { type ProductSafetyInfo } from '@/components/Shop/Product/ProductSafety';
import Specs from '@/components/Shop/Product/Specs';
import StickyBuyBar from '@/components/Shop/Product/StickyBuyBar';
import SetCard from '@/components/Shop/Sets/SetCard';
import Breadcrumbs, { GroupCrumb } from '@/components/UI/Breadcrumbs';
import Chip from '@/components/UI/Chip';
import Mascot from '@/components/UI/Mascot';
import Pagination from '@/components/UI/Pagination';
import SectionHeading from '@/components/UI/SectionHeading';
import { SwatchDot } from '@/components/UI/Swatch';
import Tag from '@/components/UI/Tag';
import { home } from '@/routes';
import catalog from '@/routes/catalog';
import type { LegoSet, Paginated, Product } from '@/types';

type Props = {
    product: { data: Product };
    suggestions: { data: Product[] };
    print_variants: { data: Product[] };
    related_sets: Paginated<LegoSet>;
    product_safety: ProductSafetyInfo;
};

/** "Leverbaar in 52 kleuren, waarvan 49 direct op voorraad." */
function availability(product: Product): string | null {
    const total = product.sibling_colors.length;

    if (product.type !== 'part' || total < 2) {
        return null;
    }

    const inStock = product.sibling_colors.filter((variant) => variant.stock > 0).length;

    return `Leverbaar in ${total} kleuren, waarvan ${inStock} direct op voorraad.`;
}

export default function ProductPage({ product: { data: product }, suggestions: { data: suggestions }, print_variants, related_sets, product_safety }: Props) {
    const buyBoxRef = useRef<HTMLDivElement>(null);
    const [quantity, setQuantity] = useState<number | null>(defaultQuantity(product));
    const isPart = product.type === 'part';
    const setCount = related_sets.meta?.total ?? related_sets.data.length;
    const label = product.color ? `${product.title} in ${product.color.name}` : product.title;
    const sub = availability(product);
    // Print variants have their own section; do not list them twice.
    const printIds = new Set(print_variants.data.map((variant) => variant.id));
    const related = suggestions.filter((suggestion) => !printIds.has(suggestion.id)).slice(0, 10);

    // Reset when another colour is chosen.
    useEffect(() => setQuantity(defaultQuantity(product)), [product.id]);

    return (
        <>
            <Container className="pb-4 pt-4">
                <Breadcrumbs
                    items={[
                        { label: 'Home', href: home().url },
                        isPart ? { label: 'Onderdelen', href: catalog.parts().url } : { label: 'Minifiguren', href: catalog.minifigs().url },
                        ...(product.category_group ? [{ label: <GroupCrumb name={product.category_group.label} color={product.category_group.color} />, href: product.category_group.url }] : []),
                        ...(isPart && product.category_link ? [{ label: product.category_link.label, href: product.category_link.url }] : []),
                        { label: product.title },
                    ]}
                />
            </Container>

            <Container className="grid items-start gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-md bg-surface-soft md:sticky md:top-44 md:h-[27.5rem]">
                    <ProductImage key={product.id} src={product.image} alt={label} type={product.type} className="size-3/5 mix-blend-multiply" />
                    {product.color && (
                        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-sm bg-surface px-3 py-1.5 text-caption font-semibold text-ink">
                            <SwatchDot color={product.color} />
                            {product.color.name}
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-col gap-5">
                    <div>
                        <div className="mb-2 flex flex-wrap gap-2">
                            {product.lego_number && <Tag tone="primary">{isPart ? `LEGO-nr. ${product.lego_number}` : product.lego_number}</Tag>}
                            {product.category_link && (
                                <Link href={product.category_link.url} className="rounded-sm hover:brightness-95">
                                    <Tag>{product.category_link.label}</Tag>
                                </Link>
                            )}
                        </div>
                        <h1 className="text-h1 text-ink">{product.title}</h1>
                        {sub && <p className="mt-2 text-body-lg text-text">{sub}</p>}
                    </div>
                    <BuyBox ref={buyBoxRef} product={product} quantity={quantity} onQuantityChange={setQuantity} />
                    <Specs product={product} setCount={setCount} />
                    <ProductSafety {...product_safety} />
                </div>
            </Container>

            <Container className="pb-4">
                {isPart && product.sibling_colors.length > 1 && <BulkColorTable product={product} />}

                {print_variants.data.length > 0 && (
                    <section className="pt-14">
                        <SectionHeading title={`${product.title} met print`} lead="Zelfde vorm, met ogen, gezichtjes of een andere opdruk." />
                        <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0">
                            <div className="compartments flex w-max sm:grid sm:w-auto sm:grid-cols-3 lg:grid-cols-5">
                            {print_variants.data.map((variant) => (
                                <ProductCard key={variant.id} product={variant} className="w-44 shrink-0 sm:w-auto" />
                            ))}
                            </div>
                        </div>
                    </section>
                )}

                {related.length > 0 && (
                    <section aria-labelledby="suggestions-heading" className="mt-14 rounded-md bg-surface-soft p-6">
                        <h2 id="suggestions-heading" className="mb-4 text-h2 text-ink">
                            {isPart ? 'Andere onderdelen die je vaak nodig hebt' : 'Andere minifiguren'}
                        </h2>
                        <ul className="flex flex-wrap gap-2">
                            {related.map((suggestion) => (
                                <li key={suggestion.id} className="max-w-full">
                                    <Chip href={suggestion.url} className="max-w-full">
                                        <span className="truncate">
                                            {suggestion.lego_number ? `${suggestion.lego_number} · ` : ''}
                                            {suggestion.title}
                                            {suggestion.color ? ` · ${suggestion.color.name}` : ''}
                                        </span>
                                    </Chip>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {related_sets.data.length > 0 && (
                    <section id="sets" aria-labelledby="sets-heading" className="scroll-mt-40 pt-14">
                        <div className="mb-4 flex items-center gap-4 sm:gap-5">
                            <Mascot name="ruimte" width={470} height={480} decorative className="w-20 shrink-0 sm:w-28" />
                            <div className="min-w-0">
                                <h2 id="sets-heading" className="text-h2 text-ink">
                                    Komt voor in {setCount} {setCount === 1 ? 'set' : 'sets'}
                                </h2>
                                <p className="mt-1 text-body-lg text-text">Heb je een van deze sets? Bekijk welke onderdelen je er nog bij kunt bestellen.</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(17.5rem,1fr))] gap-3">
                            {related_sets.data.map((set) => (
                                <SetCard key={set.id} set={set} compact />
                            ))}
                        </div>
                        <Pagination pagination={related_sets} label="Sets paginering" preserveScroll />
                    </section>
                )}
            </Container>

            <StickyBuyBar product={product} quantity={quantity ?? 1} target={buyBoxRef} />
        </>
    );
}
