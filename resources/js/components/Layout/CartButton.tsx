import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';

import { buttonClasses } from '@/components/UI/Button';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import { formatEuros, formatNumber } from '@/lib/format';
import { toastManager } from '@/lib/toast';

/** Header cart button with item count and running total; opens the cart drawer. */
export default function CartButton({ onOpen }: { onOpen: () => void }) {
    const { count, total } = useCart();

    return (
        <button
            type="button"
            data-cart-button
            onClick={() => {
                toastManager.close();
                onOpen();
            }}
            aria-label={`Mandje, ${count} ${count === 1 ? 'onderdeel' : 'onderdelen'}, ${formatEuros(total)}`}
            className={cn(buttonClasses({ variant: 'quiet', size: 'lg' }), 'px-2.5 sm:px-3')}
        >
            <span data-cart-icon className="relative flex">
                <ShoppingCartIcon size={24} aria-hidden="true" />
                {count > 0 && (
                    <span aria-hidden="true" className="absolute -right-2.5 -top-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-ink px-1 text-caption font-semibold leading-none text-white sm:hidden">
                        {count > 99 ? '99+' : count}
                    </span>
                )}
            </span>
            <span aria-hidden="true" className="hidden flex-col items-start leading-tight tabular-nums sm:flex">
                <span className="text-body font-semibold text-ink">Mandje{count > 0 && ` (${formatNumber(count)})`}</span>
                <span className="text-body font-normal text-text">{formatEuros(total)}</span>
            </span>
        </button>
    );
}
