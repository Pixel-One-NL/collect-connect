import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Mascot, { type MascotName } from './Mascot';

/** Friendly "nothing here" block with optional mascot and action. */
export default function EmptyState({
    title,
    text,
    action,
    mascot,
    className,
}: {
    title: ReactNode;
    text?: ReactNode;
    action?: ReactNode;
    mascot?: MascotName;
    className?: string;
}) {
    return (
        <div role="status" className={cn('flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong/60 p-8 text-center sm:flex-row sm:text-left', className)}>
            {mascot && <Mascot name={mascot} width={96} height={96} decorative className="w-20 shrink-0 sm:w-24" />}
            <div className="flex flex-col items-center gap-1 sm:items-start">
                <p className="text-h4 text-ink">{title}</p>
                {text && <p className="max-w-prose text-body text-muted">{text}</p>}
                {action && <div className="mt-2">{action}</div>}
            </div>
        </div>
    );
}
