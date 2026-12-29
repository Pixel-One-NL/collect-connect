import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { useEffect, useState, type FormEvent } from 'react';

import Button from '@/components/UI/Button';
import NumberField from '@/components/UI/NumberField';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';

export type AddToCartFormProps = {
    productId: number;
    stock: number;
    purchasable: boolean;
    /** Used for the quantity field's accessible name. */
    name: string;
    defaultQuantity?: number;
    /** `md` fills a product card; `sm` is for list rows. */
    size?: 'sm' | 'md';
    className?: string;
};

/** Quantity + cart button. Shows a short ✓ state after a successful add. */
export default function AddToCartForm({ productId, stock, purchasable, name, defaultQuantity = 1, size = 'md', className }: AddToCartFormProps) {
    const { addItem, processing } = useCart();
    const [quantity, setQuantity] = useState<number | null>(Math.min(defaultQuantity, Math.max(stock, 1)));
    const [added, setAdded] = useState(false);
    const busy = processing === productId;
    const disabled = !purchasable || stock < 1;

    useEffect(() => {
        if (!added) {
            return;
        }
        const timer = window.setTimeout(() => setAdded(false), 1200);
        return () => window.clearTimeout(timer);
    }, [added]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (disabled || !quantity) {
            return;
        }
        addItem(productId, quantity, { onSuccess: () => setAdded(true) });
    };

    return (
        <form onSubmit={submit} className={cn('flex gap-1.5', className)}>
            <NumberField
                value={quantity}
                onValueChange={setQuantity}
                min={1}
                max={Math.max(stock, 1)}
                disabled={disabled}
                size={size}
                hideButtons
                aria-label={`Aantal ${name}`}
                className={size === 'sm' ? 'w-14' : 'w-20'}
            />
            <Button
                type="submit"
                size={size}
                variant={added ? 'success' : size === 'md' ? 'primary' : 'outline'}
                disabled={disabled}
                loading={busy}
                iconOnly
                aria-label={`${name} in mandje`}
                title="In mandje"
                className={size === 'md' ? 'flex-1' : undefined}
            >
                {!busy && (
                    <span className="relative flex size-5 items-center justify-center">
                        <ShoppingCartIcon size={20} className={cn('absolute transition-[opacity,scale] duration-(--duration-base)', added ? 'scale-75 opacity-0' : 'opacity-100')} aria-hidden="true" />
                        <CheckIcon size={20} weight="bold" className={cn('absolute transition-[opacity,scale] duration-(--duration-base)', added ? 'opacity-100' : 'scale-75 opacity-0')} aria-hidden="true" />
                    </span>
                )}
            </Button>
        </form>
    );
}
