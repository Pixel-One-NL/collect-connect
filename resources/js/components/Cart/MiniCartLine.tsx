import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import ProductImage from '@/components/Shop/Products/ProductImage';
import NumberField from '@/components/UI/NumberField';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import { formatEuros } from '@/lib/format';
import type { CartItem } from '@/types';

/** One line of the cart drawer, laid out like a packing slip: part, colour and number, quantity, line total. */
export default function MiniCartLine({ item, onRemove }: { item: CartItem; onRemove: (item: CartItem) => void }) {
    const { updateQuantity, processing } = useCart();
    const [quantity, setQuantity] = useState<number | null>(item.quantity);
    const busy = processing === item.id;
    const label = item.color ? `${item.name}, ${item.color}` : item.name;

    useEffect(() => setQuantity(item.quantity), [item.quantity]);

    return (
        <div className={cn('grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 py-4 transition-opacity duration-(--duration-base)', busy && 'opacity-60')}>
            <Link href={item.url} tabIndex={-1} aria-hidden="true">
                <ProductImage src={item.image} alt="" className="size-18" />
            </Link>
            <div className="min-w-0">
                <div className="flex items-start justify-between gap-4">
                    <Link href={item.url} className="text-body font-semibold text-ink hover:text-primary hover:underline">
                        {item.name}
                    </Link>
                    <span className="shrink-0 text-body font-semibold tabular-nums text-ink">{formatEuros(item.price * item.quantity)}</span>
                </div>
                <p className="text-body text-text">
                    {[item.color, item.lego_number].filter(Boolean).join(', ')}
                    <span className="block tabular-nums">{formatEuros(item.price)} per stuk</span>
                </p>
                <div className="mt-2 flex items-center gap-3">
                    <NumberField
                        value={quantity}
                        onValueChange={setQuantity}
                        onValueCommitted={(value) => (value ? value !== item.quantity && updateQuantity(item.id, value) : setQuantity(item.quantity))}
                        min={1}
                        max={Math.max(item.stock, 1)}
                        size="sm"
                        aria-label={`Aantal ${label}`}
                        className="w-28"
                    />
                    <button
                        type="button"
                        onClick={() => onRemove(item)}
                        disabled={busy}
                        aria-label={`Verwijder ${label}`}
                        className="ml-auto cursor-pointer py-1 text-body text-text underline underline-offset-4 hover:text-danger disabled:cursor-not-allowed"
                    >
                        Verwijder
                    </button>
                </div>
                {item.quantity >= item.stock && <p className="mt-1.5 text-caption font-semibold text-warning">Maximaal {item.stock}: meer is er niet op voorraad</p>}
            </div>
        </div>
    );
}
