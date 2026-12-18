import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';

import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import type { Product } from '@/types';

import AddToCartForm from './AddToCartForm';
import ProductImage from './ProductImage';

/** Grid card: photo, number + colour count, name, colour, price over stock, and quick add. */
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
                'group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-card',
                'transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised',
                className,
            )}
        >
            <div className="flex h-32 items-center justify-center border-b border-line-soft p-3 sm:h-40 sm:p-4">
                <ProductImage src={product.image} alt={label} type={product.type} className="size-full group-hover:scale-[1.02]" />
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                <div className="flex min-h-4 items-center justify-between gap-2 text-caption text-muted">
                    <span className="truncate">{product.lego_number}</span>
                    {colorCount > 1 && <span className="shrink-0">{colorCount} kleuren</span>}
                </div>
                <h3 className="line-clamp-2 min-h-10 text-body font-semibold text-ink">
                    <Link href={product.url} className="after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:outline-none">
                        {product.title}
                    </Link>
                </h3>
                <p className="flex min-h-5 items-center gap-2 truncate text-body text-text">
                    {product.color && (
                        <>
                            <SwatchDot color={product.color} />
                            <span className="truncate">{product.color.name}</span>
                        </>
                    )}
                </p>
                <div className="mt-auto flex flex-col items-start gap-0.5 border-t border-line-soft pt-3">
                    <Price cents={product.price} size="card" />
                    <StockLabel stock={product.stock} />
                </div>
                <AddToCartForm
                    productId={product.id}
                    stock={product.stock}
                    purchasable={product.purchasable}
                    name={label}
                    defaultQuantity={defaultQuantity}
                    size="sm"
                    className="relative z-10 mt-1.5"
                    fieldClassName="max-sm:hidden"
                />
            </div>
        </article>
    );
}
