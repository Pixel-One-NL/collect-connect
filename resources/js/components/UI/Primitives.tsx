import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Uppercase label above headings. */
export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
    return <p className={cn('eyebrow text-primary', className)}>{children}</p>;
}

/** Keyboard key hint, e.g. "/". */
export function Kbd({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <kbd className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-b-2 border-line-strong bg-surface px-1 font-sans text-caption font-semibold text-muted', className)}>
            {children}
        </kbd>
    );
}

/** Loading placeholder for deferred content. */
export function Skeleton({ className }: { className?: string }) {
    return <span aria-hidden="true" className={cn('block animate-pulse rounded-md bg-line-soft', className)} />;
}

/** "Naar de inhoud" link, visible on keyboard focus. */
export function SkipLink({ href = '#main' }: { href?: string }) {
    return (
        <a
            href={href}
            className="fixed left-2 top-2 z-100 -translate-y-16 rounded-md bg-ink px-3 py-2 font-semibold text-white transition-transform duration-(--duration-base) focus:translate-y-0"
        >
            Naar de inhoud
        </a>
    );
}

/** Row of studs, like the top of a brick, used as a section divider. */
export function StudDivider({ tone = 'brand', className }: { tone?: 'brand' | 'yellow' | 'ink' | 'tint'; className?: string }) {
    const colors = { brand: 'text-brand', yellow: 'text-yellow', ink: 'text-ink', tint: 'text-tint' };

    return (
        <div aria-hidden="true" className={cn('h-3 w-full', colors[tone], className)}>
            <svg width="100%" height="12" className="block">
                <defs>
                    <pattern id={`studs-${tone}`} width="32" height="12" patternUnits="userSpaceOnUse">
                        <rect x="6" y="2" width="20" height="10" rx="3" fill="currentColor" />
                    </pattern>
                </defs>
                <rect width="100%" height="12" fill={`url(#studs-${tone})`} />
            </svg>
        </div>
    );
}

/** Site-width wrapper with responsive gutters. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
    return <div className={cn('container-site', className)}>{children}</div>;
}
