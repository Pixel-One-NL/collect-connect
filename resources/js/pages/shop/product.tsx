import { Head, usePage } from '@inertiajs/react';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { useRef } from 'react';

import Container from '@/components/Container';
import ProductCard from '@/components/Shop/Products/ProductCard';
import ProductImage from '@/components/Shop/Products/ProductImage';
import BulkColorTable from '@/components/Shop/Product/BulkColorTable';
import BuyBox from '@/components/Shop/Product/BuyBox';
import ColorPicker from '@/components/Shop/Product/ColorPicker';
import Specs from '@/components/Shop/Product/Specs';
import StickyBuyBar from '@/components/Shop/Product/StickyBuyBar';
import SetCard from '@/components/Shop/Sets/SetCard';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Pagination from '@/components/UI/Pagination';
import SectionHeading from '@/components/UI/SectionHeading';
import { SwatchDot } from '@/components/UI/Swatch';
import { home } from '@/routes';
import catalog from '@/routes/catalog';
import type { LegoSet, Paginated, Product } from '@/types';

type Props = {
    product: { data: Product };
    suggestions: { data: Product[] };
    print_variants: { data: Product[] };
    related_sets: Paginated<LegoSet>;
};

function Usps() {
    const { shop } = usePage().props;
    const items = [
        'Echte voorraad: wat je ziet, ligt klaar',
        shop.sameDayCutoff ? `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden` : 'Snel verzonden',
        shop.returnDays ? `Retour binnen ${shop.returnDays} dagen` : null,
    ].filter((item): item is string => Boolean(item));

    return (
        <ul className="flex flex-col gap-1.5 text-body text-text">
            {items.map((item) => (
                <li key={item} className="flex items-center gap-2">
                    <CheckIcon size={14} weight="bold" className="text-success" aria-hidden="true" />
                    {item}
                </li>
            ))}
        </ul>
    );
}

export default function ProductPage({ product: { data: product }, suggestions: { data: suggestions }, print_variants, related_sets }: Props) {
    const buyBoxRef = useRef<HTMLDivElement>(null);
    const isPart = product.type === 'part';
    const setCount = related_sets.meta?.total ?? related_sets.data.length;
    const label = product.color ? `${product.title} in ${product.color.name}` : product.title;

    return (
        <>
            <Head title={label} />
            <Container className="pb-4 pt-4">
                <Breadcrumbs
                    items={[
                        { label: 'Home', href: home().url },
                        isPart ? { label: 'Onderdelen', href: catalog.parts().url } : { label: 'Minifiguren', href: catalog.minifigs().url },
                        ...(isPart && product.category_link ? [{ label: product.category_link.label, href: product.category_link.url }] : []),
                        { label: product.title },
                    ]}
                />
            </Container>

            <Container className="grid gap-8 pb-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
                <div className="flex flex-col gap-4">
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-soft">
                        <ProductImage key={product.id} src={product.image} alt={label} type={product.type} className="size-3/4" />
                        {product.color && (
                            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-caption font-semibold text-ink shadow-card">
                                <SwatchDot color={product.color} />
                                {product.color.name}
                            </span>
                        )}
                    </div>
                    <div className="hidden md:block">
                        <Specs attributes={product.attributes} setCount={setCount} />
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <div>
                        {product.lego_number && <p className="eyebrow text-muted">{isPart ? `Onderdeel ${product.lego_number}` : product.lego_number}</p>}
                        <h1 className="mt-1 text-h1 text-ink max-sm:text-h2">{product.title}</h1>
                    </div>
                    {isPart && product.sibling_colors.length > 1 && <ColorPicker product={product} />}
                    <BuyBox ref={buyBoxRef} product={product} />
                    <Usps />
                    <div className="md:hidden">
                        <Specs attributes={product.attributes} setCount={setCount} />
                    </div>
                </div>
            </Container>

            <Container>
                {isPart && product.sibling_colors.length > 1 && <BulkColorTable product={product} />}

                {print_variants.data.length > 0 && (
                    <section className="border-t border-line py-10">
                        <SectionHeading title="Met print" lead="Dezelfde vorm, met een opdruk." />
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {print_variants.data.map((variant) => (
                                <ProductCard key={variant.id} product={variant} />
                            ))}
                        </div>
                    </section>
                )}

                {related_sets.data.length > 0 && (
                    <section id="sets" className="scroll-mt-40 border-t border-line py-10">
                        <SectionHeading
                            title={`Komt voor in ${setCount} ${setCount === 1 ? 'set' : 'sets'}`}
                            lead="Maak een van deze sets compleet: zie welke onderdelen en minifiguren wij erbij hebben."
                        />
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {related_sets.data.map((set) => (
                                <SetCard key={set.id} set={set} />
                            ))}
                        </div>
                        <Pagination pagination={related_sets} label="Sets paginering" preserveScroll />
                    </section>
                )}

                {suggestions.length > 0 && (
                    <section className="border-t border-line py-10">
                        <SectionHeading title={isPart ? 'Vaak samen nodig' : 'Andere minifiguren'} />
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                            {suggestions.slice(0, 10).map((suggestion) => (
                                <ProductCard key={suggestion.id} product={suggestion} defaultQuantity={isPart ? 10 : 1} />
                            ))}
                        </div>
                    </section>
                )}
            </Container>

            <StickyBuyBar product={product} target={buyBoxRef} />
        </>
    );
}
