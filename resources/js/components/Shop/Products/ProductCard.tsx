import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';

import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import type { Product } from '@/types';

import AddToCartForm from './AddToCartForm';
import ProductImage from './ProductImage';

/** Grid card: photo, number + colour count, name, colour, price, stock and quick add. */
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
            className={cn(
                'group relative flex flex-col rounded-lg border border-line bg-surface p-3 shadow-card',
                'transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised',
                className,
            )}
        >
            <div className="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-md bg-surface-soft">
                <ProductImage src={product.image} alt={label} type={product.type} className="size-3/4 group-hover:scale-[1.02]" />
            </div>
            <div className="flex min-h-5 items-center justify-between gap-2 text-caption text-muted">
                <span className="truncate font-semibold">{product.lego_number}</span>
                {colorCount > 1 && <span className="shrink-0">{colorCount} kleuren</span>}
            </div>
            <h3 className="mt-0.5 line-clamp-2 min-h-10 text-body font-semibold text-ink">
                <Link href={product.url} className="after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:outline-none">
                    {product.title}
                </Link>
            </h3>
            {product.color && (
                <p className="mt-1 flex items-center gap-1.5 text-caption text-text">
                    <SwatchDot color={product.color} />
                    {product.color.name}
                </p>
            )}
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
                <Price cents={product.price} />
                <StockLabel stock={product.stock} short />
            </div>
            <AddToCartForm
                productId={product.id}
                stock={product.stock}
                purchasable={product.purchasable}
                name={label}
                defaultQuantity={defaultQuantity}
                size="sm"
                className="relative z-10 mt-3"
            />
        </article>
    );
}
