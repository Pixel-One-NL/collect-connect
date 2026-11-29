import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type TagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'yellow';

const tones: Record<TagTone, string> = {
    neutral: 'bg-surface-soft text-text',
    primary: 'bg-tint text-primary',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    yellow: 'bg-yellow text-ink',
};

/** Small status label, e.g. "Betaald", "Uitgelicht", "Standaard". */
export default function Tag({ tone = 'neutral', className, children }: { tone?: TagTone; className?: string; children: ReactNode }) {
    return <span className={cn('inline-flex h-6 items-center gap-1 rounded-sm px-2 text-caption font-semibold', tones[tone], className)}>{children}</span>;
}
