import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { useEffect, useRef, useState } from 'react';

import Button from '@/components/UI/Button';
import NumberField from '@/components/UI/NumberField';
import { useCart } from '@/hooks/useCart';

/** Cart button that turns into a stepper for the quantity in the cart, so you can see which pieces you already have. */
export default function SetItemCart({ productId, stock, name }: { productId: number; stock: number; name: string }) {
    const { items, addItem, updateQuantity, removeItem, processing } = useCart();
    const inCart = items.find((item) => item.id === productId)?.quantity ?? 0;
    const busy = processing === productId;
    const [quantity, setQuantity] = useState<number | null>(inCart);
    const wrapper = useRef<HTMLDivElement>(null);
    const keepFocus = useRef(false);

    // Also resets a rejected quantity once the request has finished.
    useEffect(() => {
        if (!busy) {
            setQuantity(inCart);
        }
    }, [inCart, busy]);

    // The button and the stepper replace each other; without this, keyboard focus would be lost.
    const inCartAtAll = inCart > 0;
    useEffect(() => {
        if (keepFocus.current) {
            keepFocus.current = false;
            wrapper.current?.focus({ preventScroll: true });
        }
    }, [inCartAtAll]);

    if (stock < 1 && !inCartAtAll) {
        return null;
    }

    const commit = (next: number | null) => {
        if (next === null || next === inCart) {
            setQuantity(inCart);
        } else if (next < 1) {
            keepFocus.current = true;
            removeItem(productId);
        } else {
            updateQuantity(productId, next);
        }
    };

    return (
        <div ref={wrapper} tabIndex={-1} role="group" aria-label={`${name} in mandje`} className="relative z-10 mt-2 rounded-md">
            {inCartAtAll ? (
                <NumberField
                    value={quantity}
                    onValueChange={setQuantity}
                    onValueCommitted={commit}
                    min={0}
                    max={Math.max(stock, inCart)}
                    disabled={busy}
                    aria-label={`Aantal ${name} in mandje`}
                    className="w-full"
                />
            ) : (
                <Button
                    onClick={() => {
                        keepFocus.current = true;
                        addItem(productId, 1);
                    }}
                    loading={busy}
                    aria-label={`${name} in mandje`}
                    title="In mandje"
                    className="w-full"
                >
                    {!busy && <ShoppingCartIcon size={20} aria-hidden="true" />}
                </Button>
            )}
        </div>
    );
}
