import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export const LOW_STOCK = 10;

/** "5.691 op voorraad", "Nog 6 op voorraad" (low) or "Uitverkocht". */
export default function StockLabel({ stock, short = false, className }: { stock: number; short?: boolean; className?: string }) {
    if (stock < 1) {
        return <span className={cn('inline-flex items-center gap-1.5 text-caption font-semibold text-danger', className)}><Dot className="bg-danger" />Uitverkocht</span>;
    }

    if (stock < LOW_STOCK) {
        return (
            <span className={cn('inline-flex items-center gap-1.5 text-caption font-semibold text-warning', className)}>
                <Dot className="bg-warning" />
                {short ? `Nog ${stock}` : `Nog ${stock} op voorraad`}
            </span>
        );
    }

    return (
        <span className={cn('inline-flex items-center gap-1.5 text-caption font-medium text-success', className)}>
            <Dot className="bg-success" />
            {formatNumber(stock)} op voorraad
        </span>
    );
}

function Dot({ className }: { className: string }) {
    return <span aria-hidden="true" className={cn('size-1.5 rounded-full', className)} />;
}
