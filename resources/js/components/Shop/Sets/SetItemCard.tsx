import { Link } from '@inertiajs/react';

import ProductImage from '@/components/Shop/Products/ProductImage';
import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import type { SetItem } from '@/types';

import SetItemCart from './SetItemCart';

/** One part or minifigure from a set: the product card's order, plus how many the set needs. */
export default function SetItemCard({ item }: { item: SetItem }) {
    const label = item.color ? `${item.title} in ${item.color.name}` : item.title;

    return (
        <article className={cn('group relative flex min-w-0 flex-col border border-line bg-surface p-3 sm:p-4', item.url && 'transition-colors duration-(--duration-fast) hover:z-10 hover:border-primary')}>
            <ProductImage src={item.image} alt={label} type={item.type} className="h-32 w-full sm:h-44" />
            <p className="mt-3 flex justify-between gap-2 text-caption text-muted">
                <span className="truncate">{item.lego_number}</span>
                <strong className="shrink-0 font-semibold tabular-nums text-ink">{formatNumber(item.quantity_in_set)}× in set</strong>
            </p>
            <h3 className="mt-1 line-clamp-2 text-body font-semibold text-ink">
                {item.url ? (
                    <Link
                        href={item.url}
                        className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
                    >
                        {item.title}
                    </Link>
                ) : (
                    item.title
                )}
            </h3>
            {item.color && (
                <p className="mt-0.5 flex items-center gap-1.5 text-body text-text">
                    <SwatchDot color={item.color} />
                    <span className="truncate">{item.color.name}</span>
                </p>
            )}
            <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-3">
                {item.id !== null && item.price !== null ? (
                    <>
                        <Price cents={item.price} size="card" />
                        <StockLabel stock={item.stock} />
                    </>
                ) : (
                    <p className="text-body text-muted">Niet in catalogus</p>
                )}
            </div>
            {item.id !== null && <SetItemCart productId={item.id} stock={item.stock} name={label} />}
        </article>
    );
}
