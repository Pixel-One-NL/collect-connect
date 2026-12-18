import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { useEffect, useState, type RefObject } from 'react';

import Button from '@/components/UI/Button';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';
import type { Product } from '@/types';

/** Mobile-only bar that slides up once the buy box scrolls out of view. Adds the quantity chosen in the buy box. */
export default function StickyBuyBar({ product, quantity, target }: { product: Product; quantity: number; target: RefObject<HTMLElement | null> }) {
    const { addItem, processing } = useCart();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const element = target.current;
        if (!element) {
            return;
        }
        const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0));
        observer.observe(element);
        return () => observer.disconnect();
    }, [target]);

    const soldOut = !product.purchasable || product.stock < 1;

    return (
        <div
            aria-hidden={!visible}
            inert={!visible}
            className={cn(
                'fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-surface px-4 py-3 shadow-float md:hidden',
                'transition-transform duration-(--duration-slow)',
                visible ? 'translate-y-0' : 'translate-y-full',
            )}
        >
            <div className="min-w-0 tabular-nums">
                <p className="text-caption text-muted">{soldOut ? 'Uitverkocht' : `${quantity} × ${formatCents(product.price)}`}</p>
                <p className="text-h3 font-bold text-ink">{formatCents(product.price * quantity)}</p>
            </div>
            <Button size="lg" disabled={soldOut} loading={processing === product.id} onClick={() => addItem(product.id, quantity)} className="flex-1">
                <ShoppingCartIcon size={18} />
                In mandje
            </Button>
        </div>
    );
}
