import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export const LOW_STOCK = 10;

/** "5.691 op voorraad", "Nog 6 op voorraad" (low) or "Uitverkocht". */
export default function StockLabel({ stock, short = false, size = 'sm', className }: { stock: number; short?: boolean; size?: 'sm' | 'md'; className?: string }) {
    const text = size === 'md' ? 'text-body' : 'text-caption';

    if (stock < 1) {
        return <span className={cn('font-semibold text-danger', text, className)}>Uitverkocht</span>;
    }

    if (stock < LOW_STOCK) {
        return (
            <span className={cn('font-semibold text-warning', text, className)}>
                {short ? `Nog ${stock}` : `Nog ${stock} op voorraad`}
            </span>
        );
    }

    return (
        <span className={cn('font-semibold tabular-nums text-success', text, className)}>
            {formatNumber(stock)} op voorraad
        </span>
    );
}
