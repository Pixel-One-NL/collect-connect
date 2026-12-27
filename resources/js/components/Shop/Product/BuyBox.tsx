import { Link, usePage } from '@inertiajs/react';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info';
import { ShieldCheckIcon } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';
import { forwardRef, type ReactNode } from 'react';

import Button from '@/components/UI/Button';
import NumberField from '@/components/UI/NumberField';
import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import { formatCents, formatNumber } from '@/lib/format';
import pages from '@/routes/pages';
import type { Product } from '@/types';

import ColorPicker from './ColorPicker';
import GuaranteeNotice from './GuaranteeNotice';
import NotifyForm from './NotifyForm';

const linkClasses = 'cursor-pointer text-left underline underline-offset-2 hover:text-primary';

const PRESETS = [10, 25, 50, 100];

/** Quantity a product page starts with: parts are bought by the handful. */
export function defaultQuantity(product: Product): number {
    return product.type === 'part' ? Math.max(1, Math.min(10, product.stock)) : 1;
}

/** Shop promises under the buy button; only the configured ones show. */
function TrustList() {
    const { shop } = usePage().props;
    const items: { icon: ReactNode; text: ReactNode }[] = [
        { icon: <CheckIcon size={18} />, text: 'Echte voorraad: wat je ziet, ligt klaar' },
        {
            icon: <TruckIcon size={18} />,
            text: (
                <>
                    {shop.sameDayCutoff && `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden. `}
                    <Link href={pages.show('verzending').url} className={linkClasses}>
                        Verzendkosten en levertijd
                    </Link>
                </>
            ),
        },
        ...(shop.freeShippingFrom ? [{ icon: <CheckIcon size={18} />, text: `Gratis verzending vanaf ${formatCents(shop.freeShippingFrom)}` }] : []),
        {
            icon: <ArrowUUpLeftIcon size={18} />,
            text: (
                <Link href={pages.show('retourneren').url} className={linkClasses}>
                    {shop.returnDays} dagen bedenktijd en retourneren
                </Link>
            ),
        },
        { icon: <ShieldCheckIcon size={18} />, text: <GuaranteeNotice className={linkClasses} /> },
    ];

    return (
        <ul className="flex flex-col gap-2 border-t border-line pt-4 text-body text-text">
            {items.map((item, index) => (
                <li key={index} className="flex items-center gap-2.5">
                    <span className="flex text-primary" aria-hidden="true">
                        {item.icon}
                    </span>
                    <span>{item.text}</span>
                </li>
            ))}
        </ul>
    );
}

type BuyBoxProps = {
    product: Product;
    quantity: number | null;
    onQuantityChange: (quantity: number | null) => void;
};

/** One card: colour choice, price and stock, quantity (presets + stepper, capped at stock), add to cart and promises. */
const BuyBox = forwardRef<HTMLDivElement, BuyBoxProps>(function BuyBox({ product, quantity, onQuantityChange }, ref) {
    const { addItem, processing } = useCart();
    const isPart = product.type === 'part';
    const label = product.color ? `${product.title} in ${product.color.name}` : product.title;
    const soldOut = !product.purchasable || product.stock < 1;
    const hasColors = isPart && product.sibling_colors.length > 1;

    const atMax = quantity !== null && quantity >= product.stock;
    const presets = PRESETS.filter((preset) => preset <= product.stock);

    return (
        <div ref={ref} className="flex flex-col gap-4 rounded-xl border-line sm:border sm:p-5">
            {hasColors && <ColorPicker product={product} />}

            <div className={cn('flex flex-wrap items-end justify-between gap-3', hasColors && 'border-t border-line pt-4')}>
                <div>
                    <Price cents={product.price} size="xl" className="block" />
                    <p className="text-body text-muted">{isPart ? 'per stuk, incl. btw' : 'incl. btw'}</p>
                </div>
                <StockLabel stock={product.stock} size="md" />
            </div>

            {soldOut ? (
                <NotifyForm productId={product.id} label={label} />
            ) : (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (quantity) {
                            addItem(product.id, quantity);
                        }
                    }}
                    className="flex flex-col gap-2.5"
                >
                    {isPart && presets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-body text-muted max-sm:sr-only">Snel kiezen:</span>
                            <div role="group" aria-label="Snel een aantal kiezen" className="flex gap-1.5 max-sm:grid max-sm:w-full max-sm:grid-cols-4">
                                {presets.map((preset) => (
                                    <button
                                        key={preset}
                                        type="button"
                                        aria-pressed={quantity === preset}
                                        onClick={() => onQuantityChange(preset)}
                                        className={cn(
                                            'h-9 min-w-12 cursor-pointer rounded-md border border-line bg-surface px-2 text-body font-semibold tabular-nums text-ink max-sm:h-11',
                                            'transition-colors duration-(--duration-fast) hover:border-line-strong aria-pressed:border-primary aria-pressed:bg-tint aria-pressed:text-primary',
                                        )}
                                    >
                                        {preset}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="flex flex-wrap gap-2.5">
                        <NumberField value={quantity} onValueChange={onQuantityChange} min={1} max={product.stock} size="lg" aria-label={`Aantal ${label}`} className="w-full sm:w-40" />
                        <Button type="submit" size="lg" loading={processing === product.id} className="min-w-52 flex-1">
                            <ShoppingCartIcon size={18} />
                            In mandje
                            {quantity ? <span className="tabular-nums">· {formatCents(product.price * quantity)}</span> : null}
                        </Button>
                    </div>
                    {atMax && (
                        <p className="flex items-center gap-1.5 text-body text-warning" role="status">
                            <InfoIcon size={14} aria-hidden="true" />
                            Je hebt het maximum gekozen: er zijn er {formatNumber(product.stock)} op voorraad.
                        </p>
                    )}
                </form>
            )}

            <TrustList />
        </div>
    );
});

export default BuyBox;
