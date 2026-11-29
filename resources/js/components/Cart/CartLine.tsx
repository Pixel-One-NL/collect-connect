import { Link } from '@inertiajs/react';
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash';
import { useEffect, useState } from 'react';

import ProductImage from '@/components/Shop/Products/ProductImage';
import Button from '@/components/UI/Button';
import Checkbox from '@/components/UI/Checkbox';
import NumberField from '@/components/UI/NumberField';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import Tooltip from '@/components/UI/Tooltip';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import { formatEuros } from '@/lib/format';
import type { CartItem } from '@/types';

/** One cart line: optional selection checkbox, product, quantity, stock, total and remove. */
export default function CartLine({
    item,
    selecting = false,
    compact = false,
    onRemove,
}: {
    item: CartItem;
    selecting?: boolean;
    compact?: boolean;
    onRemove: (item: CartItem) => void;
}) {
    const { updateQuantity, processing } = useCart();
    const [quantity, setQuantity] = useState<number | null>(item.quantity);
    const busy = processing === item.id;
    const label = item.color ? `${item.name}, ${item.color}` : item.name;

    useEffect(() => setQuantity(item.quantity), [item.quantity]);

    return (
        <div className={cn('flex items-center gap-3 py-3 transition-opacity duration-(--duration-base)', busy && 'opacity-60')}>
            {selecting && (
                <span className="flex animate-fade-in">
                    <Checkbox value={String(item.id)} aria-label={`Selecteer ${label}`} />
                </span>
            )}
            <Link
                href={item.url}
                tabIndex={-1}
                aria-hidden="true"
                className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-soft', compact ? 'size-12' : 'size-14')}
            >
                <ProductImage src={item.image} alt="" className="size-full p-1" />
            </Link>
            <div className={cn('flex min-w-0 flex-1 flex-col gap-2', !compact && 'sm:flex-row sm:items-center sm:gap-4')}>
                <div className="min-w-0 flex-1">
                    <Link href={item.url} className="line-clamp-2 text-body font-semibold text-ink hover:text-primary">
                        {item.name}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-caption text-text">
                        {item.color && (
                            <>
                                <SwatchDot color={{ hex: item.color_hex ?? 'e3e8ef', name: item.color }} />
                                {item.color} ·
                            </>
                        )}
                        {item.lego_number && <span>{item.lego_number} ·</span>}
                        <span className="tabular-nums">{formatEuros(item.price)} /st</span>
                    </p>
                    {item.quantity >= item.stock && <p className="mt-1 text-caption font-medium text-warning">Maximaal {item.stock}: meer is er niet op voorraad</p>}
                </div>
                <div className="flex items-center justify-between gap-3">
                    <NumberField
                        value={quantity}
                        onValueChange={setQuantity}
                        onValueCommitted={(value) => value && value !== item.quantity && updateQuantity(item.id, value)}
                        min={1}
                        max={Math.max(item.stock, 1)}
                        size="sm"
                        aria-label={`Aantal ${label}`}
                        className="w-28"
                    />
                    {!compact && (
                        <span className="hidden w-28 sm:block">
                            <StockLabel stock={item.stock} short />
                        </span>
                    )}
                    <span className="w-20 text-right text-body font-bold tabular-nums text-ink">{formatEuros(item.price * item.quantity)}</span>
                </div>
            </div>
            <Tooltip label="Verwijderen">
                <Button variant="quiet" size="sm" iconOnly aria-label={`Verwijder ${label}`} onClick={() => onRemove(item)} disabled={busy} className="shrink-0">
                    <TrashIcon size={16} />
                </Button>
            </Tooltip>
        </div>
    );
}
