import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export const LOW_STOCK = 10;

/** "5.691 op voorraad", "Nog 6 op voorraad" (low) or "Uitverkocht". */
export default function StockLabel({ stock, short = false, size = 'sm', className }: { stock: number; short?: boolean; size?: 'sm' | 'md'; className?: string }) {
    const text = size === 'md' ? 'text-body' : 'text-caption';

    if (stock < 1) {
        return <span className={cn('inline-flex items-center gap-1.5 font-semibold text-danger', text, className)}><Dot className="bg-danger" />Uitverkocht</span>;
    }

    if (stock < LOW_STOCK) {
        return (
            <span className={cn('inline-flex items-center gap-1.5 font-semibold text-warning', text, className)}>
                <Dot className="bg-warning" />
                {short ? `Nog ${stock}` : `Nog ${stock} op voorraad`}
            </span>
        );
    }

    return (
        <span className={cn(cn('inline-flex items-center gap-1.5 text-success', size === 'md' ? 'font-semibold' : 'font-medium'), text, className)}>
            <Dot className="bg-success" />
            {formatNumber(stock)} op voorraad
        </span>
    );
}

function Dot({ className }: { className: string }) {
    return <span aria-hidden="true" className={cn('size-1.5 rounded-full', className)} />;
}
