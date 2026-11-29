import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { useEffect, useState, type RefObject } from 'react';

import Button from '@/components/UI/Button';
import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import type { Product } from '@/types';

/** Mobile-only bar that slides up once the buy box scrolls out of view. */
export default function StickyBuyBar({ product, target }: { product: Product; target: RefObject<HTMLElement | null> }) {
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
            <div className="min-w-0 flex-1">
                <Price cents={product.price} />
                <StockLabel stock={product.stock} short className="block" />
            </div>
            <Button size="lg" disabled={soldOut} loading={processing === product.id} onClick={() => addItem(product.id, 1)}>
                <ShoppingCartIcon size={18} />
                In mandje
            </Button>
        </div>
    );
}
