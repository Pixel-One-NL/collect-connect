import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';

/** Euro price from cents, with tabular figures. */
export default function Price({ cents, size = 'md', className }: { cents: number; size?: 'sm' | 'md' | 'card' | 'lg' | 'xl'; className?: string }) {
    const sizes = { sm: 'text-body font-semibold', md: 'text-body-lg font-bold', card: 'text-h3 font-bold', lg: 'text-h2', xl: 'text-h1' };

    return <span className={cn('tabular-nums text-ink', sizes[size], className)}>{formatCents(cents)}</span>;
}
