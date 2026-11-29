import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type FieldsetProps = {
    legend: ReactNode;
    /** Visually hide the legend while keeping it for screen readers. */
    hideLegend?: boolean;
    description?: ReactNode;
    disabled?: boolean;
    className?: string;
    children: ReactNode;
};

/** Groups related fields under a legend (address, billing, filter groups). */
export default function Fieldset({ legend, hideLegend, description, disabled, className, children }: FieldsetProps) {
    return (
        <BaseFieldset.Root disabled={disabled} className={cn('flex flex-col gap-4', className)}>
            <BaseFieldset.Legend className={cn('text-h4 text-ink', hideLegend && 'sr-only')}>{legend}</BaseFieldset.Legend>
            {description && <p className="-mt-2 text-body text-muted">{description}</p>}
            {children}
        </BaseFieldset.Root>
    );
}
