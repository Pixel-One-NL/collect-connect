import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Site-width wrapper (1320px) with responsive gutters. */
export default function Container({ className, children }: { className?: string; children?: ReactNode }) {
    return <div className={cn('container-site', className)}>{children}</div>;
}
