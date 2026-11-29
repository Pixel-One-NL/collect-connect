import { Link } from '@inertiajs/react';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const base =
    'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-body font-medium transition-[background-color,border-color,color] duration-(--duration-fast) ' +
    'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const looks = {
    idle: 'border-line bg-surface text-ink hover:border-line-strong',
    active: 'border-primary bg-tint text-primary',
};

export type ChipProps = {
    children: ReactNode;
    active?: boolean;
    href?: string;
    onClick?: () => void;
    /** Show a remove (×) affordance, for active-filter chips. */
    onRemove?: () => void;
    removeLabel?: string;
    leading?: ReactNode;
    className?: string;
};

/** Rounded pill: a link, a toggle, or a removable active filter. */
export default function Chip({ children, active = false, href, onClick, onRemove, removeLabel = 'filter verwijderen', leading, className }: ChipProps) {
    const classes = cn(base, looks[active || onRemove ? 'active' : 'idle'], 'cursor-pointer', className);

    if (onRemove) {
        return (
            <button type="button" onClick={onRemove} className={classes}>
                {leading}
                {children}
                <XIcon size={12} weight="bold" aria-hidden="true" />
                <span className="sr-only">{removeLabel}</span>
            </button>
        );
    }

    if (href) {
        return (
            <Link href={href} aria-current={active ? 'page' : undefined} className={classes}>
                {leading}
                {children}
            </Link>
        );
    }

    return (
        <button type="button" onClick={onClick} aria-pressed={active} className={classes}>
            {leading}
            {children}
        </button>
    );
}
