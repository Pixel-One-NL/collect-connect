import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Icon on a soft tinted square. */
export default function IconTile({ tone = 'tint', className, children }: { tone?: 'tint' | 'yellow' | 'dark'; className?: string; children: ReactNode }) {
    const tones = { tint: 'bg-tint text-primary', yellow: 'bg-yellow-soft text-ink', dark: 'bg-ink-raised text-accent' };

    return <span aria-hidden="true" className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', tones[tone], className)}>{children}</span>;
}
