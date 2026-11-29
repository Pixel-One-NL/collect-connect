import { Meter as BaseMeter } from '@base-ui/react/meter';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Static gauge, e.g. relative stock level. */
export default function Meter({ value, max = 100, label, className }: { value: number; max?: number; label: ReactNode; className?: string }) {
    return (
        <BaseMeter.Root value={value} max={max} className={cn('flex flex-col gap-1', className)}>
            <BaseMeter.Label className="sr-only">{label}</BaseMeter.Label>
            <BaseMeter.Track className="h-1 w-full overflow-hidden rounded-full bg-line-soft">
                <BaseMeter.Indicator className="h-full rounded-full bg-success" />
            </BaseMeter.Track>
        </BaseMeter.Root>
    );
}
