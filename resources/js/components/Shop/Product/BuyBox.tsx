import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info';
import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { forwardRef, useEffect, useState } from 'react';

import Button from '@/components/UI/Button';
import NumberField from '@/components/UI/NumberField';
import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import ToggleGroup from '@/components/UI/ToggleGroup';
import { useCart } from '@/hooks/useCart';
import { formatNumber } from '@/lib/format';
import type { Product } from '@/types';

import NotifyForm from './NotifyForm';

const PRESETS = [10, 25, 50, 100];

/** Price, stock, quantity (presets + stepper, capped at stock) and add to cart. */
const BuyBox = forwardRef<HTMLDivElement, { product: Product }>(function BuyBox({ product }, ref) {
    const { addItem, processing } = useCart();
    const isPart = product.type === 'part';
    const [quantity, setQuantity] = useState<number | null>(1);
    const label = product.color ? `${product.title} in ${product.color.name}` : product.title;
    const soldOut = !product.purchasable || product.stock < 1;

    // Reset when another colour is chosen.
    useEffect(() => setQuantity(1), [product.id]);

    const atMax = quantity !== null && quantity >= product.stock;
    const presets = PRESETS.filter((preset) => preset <= product.stock);

    return (
        <div ref={ref} className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-raised">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                    <Price cents={product.price} size="lg" />
                    <p className="text-caption text-muted">{isPart ? 'per stuk, incl. btw' : 'incl. btw'}</p>
                </div>
                <StockLabel stock={product.stock} />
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
                    className="flex flex-col gap-3"
                >
                    {isPart && presets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-caption font-semibold text-muted">Snel kiezen</span>
                            <ToggleGroup
                                aria-label="Snel een aantal kiezen"
                                size="sm"
                                value={quantity !== null && presets.includes(quantity) ? [String(quantity)] : []}
                                onValueChange={(next) => next[0] && setQuantity(Number(next[0]))}
                                options={presets.map((preset) => ({ value: String(preset), label: String(preset) }))}
                            />
                        </div>
                    )}
                    <div className="flex gap-2">
                        <NumberField value={quantity} onValueChange={setQuantity} min={1} max={product.stock} size="lg" aria-label={`Aantal ${label}`} className="w-36" />
                        <Button type="submit" size="lg" loading={processing === product.id} className="flex-1">
                            <ShoppingCartIcon size={18} />
                            In mandje
                        </Button>
                    </div>
                    {atMax && (
                        <p className="flex items-center gap-1.5 text-caption text-warning" role="status">
                            <InfoIcon size={14} aria-hidden="true" />
                            Maximaal {formatNumber(product.stock)}: meer hebben we nu niet op voorraad.
                        </p>
                    )}
                </form>
            )}
        </div>
    );
});

export default BuyBox;
