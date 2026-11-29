import { Progress as BaseProgress } from '@base-ui/react/progress';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type ProgressProps = {
    value: number;
    max?: number;
    label?: ReactNode;
    /** Hide the label visually (kept for screen readers). */
    hideLabel?: boolean;
    tone?: 'primary' | 'success';
    className?: string;
};

/** Progress bar, e.g. the free-shipping meter or "24 van 13.613". */
export default function Progress({ value, max = 100, label, hideLabel, tone = 'primary', className }: ProgressProps) {
    return (
        <BaseProgress.Root value={Math.min(value, max)} max={max} className={cn('flex flex-col gap-1.5', className)}>
            {label && <BaseProgress.Label className={cn('text-caption font-medium text-text', hideLabel && 'sr-only')}>{label}</BaseProgress.Label>}
            <BaseProgress.Track className="h-1.5 w-full overflow-hidden rounded-full bg-line-soft">
                <BaseProgress.Indicator
                    className={cn('h-full rounded-full transition-[width] duration-(--duration-slow)', tone === 'success' ? 'bg-success' : 'bg-primary')}
                />
            </BaseProgress.Track>
        </BaseProgress.Root>
    );
}
