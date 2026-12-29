import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';

import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import type { Product } from '@/types';

import AddToCartForm from './AddToCartForm';
import ProductImage from './ProductImage';

/** One compartment of a product grid (see the `compartments` utility): photo, number, name, colour, price, stock and quick add. */
export default function ProductCard({
    product,
    defaultQuantity = 1,
    className,
    style,
}: {
    product: Product;
    defaultQuantity?: number;
    className?: string;
    style?: CSSProperties;
}) {
    const colorCount = product.sibling_colors.length;
    const label = product.color ? `${product.title} in ${product.color.name}` : product.title;

    return (
        <article
            style={style}
            className={cn('group relative flex min-w-0 flex-col border border-line bg-surface p-3 transition-colors duration-(--duration-fast) hover:z-10 hover:border-primary sm:p-4', className)}
        >
            <ProductImage src={product.image} alt={label} type={product.type} className="h-32 w-full sm:h-44" />
            <p className="mt-3 flex justify-between gap-2 text-caption text-muted">
                <span className="truncate">{product.lego_number}</span>
                {colorCount > 1 && <span className="shrink-0">{colorCount} kleuren</span>}
            </p>
            <h3 className="mt-1 line-clamp-2 text-body font-semibold text-ink">
                <Link
                    href={product.url}
                    className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
                >
                    {product.title}
                </Link>
            </h3>
            {product.color && (
                <p className="mt-0.5 flex items-center gap-1.5 text-body text-text">
                    <SwatchDot color={product.color} />
                    <span className="truncate">{product.color.name}</span>
                </p>
            )}
            <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-3">
                <Price cents={product.price} size="card" />
                <StockLabel stock={product.stock} />
            </div>
            <AddToCartForm
                productId={product.id}
                stock={product.stock}
                purchasable={product.purchasable}
                name={label}
                defaultQuantity={defaultQuantity}
                className="relative z-10 mt-2"
            />
        </article>
    );
}
