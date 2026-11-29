import { Link } from '@inertiajs/react';

import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import type { Product } from '@/types';

import AddToCartForm from './AddToCartForm';
import ProductImage from './ProductImage';

/** Compact list-view row with the same data and quick add as the card. */
export default function ProductRow({ product, defaultQuantity = 1 }: { product: Product; defaultQuantity?: number }) {
    const label = product.color ? `${product.title} in ${product.color.name}` : product.title;

    return (
        <li className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 px-3 py-2.5 transition-colors duration-(--duration-fast) hover:bg-surface-soft sm:grid-cols-[3rem_5rem_1fr_8rem_5rem_auto]">
            <ProductImage src={product.image} alt="" type={product.type} className="size-12 rounded-md" />
            <span className="hidden truncate text-caption font-semibold text-muted sm:block">{product.lego_number}</span>
            <span className="min-w-0">
                <Link href={product.url} className="block truncate text-body font-semibold text-ink hover:text-primary">
                    {product.title}
                </Link>
                <span className="flex items-center gap-1.5 text-caption text-text">
                    {product.color && (
                        <>
                            <SwatchDot color={product.color} />
                            {product.color.name}
                        </>
                    )}
                    <span className="sm:hidden">
                        · <Price cents={product.price} size="sm" />
                    </span>
                </span>
            </span>
            <span className="hidden sm:block">
                <StockLabel stock={product.stock} short />
            </span>
            <span className="hidden text-right sm:block">
                <Price cents={product.price} size="sm" />
            </span>
            <AddToCartForm productId={product.id} stock={product.stock} purchasable={product.purchasable} name={label} defaultQuantity={defaultQuantity} size="sm" compact />
        </li>
    );
}
