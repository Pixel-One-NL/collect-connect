import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Plain icon in front of a title, lined up with its first line. */
export default function IconTile({ className, children }: { className?: string; children: ReactNode }) {
    return <span aria-hidden="true" className={cn('flex shrink-0 text-primary', className)}>{children}</span>;
}
