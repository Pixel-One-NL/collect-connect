import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';

import { buttonClasses } from '@/components/UI/Button';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/cn';
import { formatEuros } from '@/lib/format';

/** Header cart button with item count and running total; opens the cart drawer. */
export default function CartButton({ onOpen }: { onOpen: () => void }) {
    const { count, total } = useCart();

    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={`Mandje, ${count} ${count === 1 ? 'onderdeel' : 'onderdelen'}, ${formatEuros(total)}`}
            className={cn(buttonClasses({ variant: 'quiet', size: 'lg' }), 'px-2.5 sm:px-3')}
        >
            <span className="relative flex">
                <ShoppingCartIcon size={22} aria-hidden="true" />
                {count > 0 && (
                    <span
                        key={count}
                        aria-hidden="true"
                        className="absolute -right-2 -top-2 flex h-4.5 min-w-4.5 animate-pulse-once items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white"
                    >
                        {count}
                    </span>
                )}
            </span>
            <span aria-hidden="true" className="hidden flex-col items-start leading-tight sm:flex">
                <span className="text-caption font-medium text-muted">Mandje</span>
                <span className="text-body font-bold tabular-nums text-ink">{formatEuros(total)}</span>
            </span>
        </button>
    );
}
