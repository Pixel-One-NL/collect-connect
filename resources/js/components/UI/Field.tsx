import { Field as BaseField } from '@base-ui/react/field';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type FieldProps = {
    label?: ReactNode;
    /** Hint below the control. */
    description?: ReactNode;
    /** Server-side message, e.g. from Inertia's `form.errors`. */
    error?: string | null;
    optional?: boolean;
    /** Visually hide the label while keeping it for screen readers. */
    hideLabel?: boolean;
    name?: string;
    disabled?: boolean;
    className?: string;
    children: ReactNode;
};

export const controlClasses =
    'h-9 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 text-body text-ink placeholder:text-muted ' +
    'transition-[border-color,box-shadow] duration-(--duration-fast) outline-none ' +
    'hover:border-ink focus:border-primary focus:ring-2 focus:ring-primary/20 ' +
    'data-invalid:border-danger data-invalid:focus:ring-danger/20 aria-invalid:border-danger ' +
    'disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-muted';

/**
 * Label, description and error around one form control. Wires ids and
 * `aria-describedby`, and marks the control invalid when `error` is set.
 */
export default function Field({ label, description, error, optional, hideLabel, name, disabled, className, children }: FieldProps) {
    return (
        <BaseField.Root name={name} invalid={Boolean(error)} disabled={disabled} className={cn('flex flex-col gap-1.5', className)}>
            {label && (
                <BaseField.Label className={cn('flex items-baseline gap-2 text-body font-semibold text-ink', hideLabel && 'sr-only')}>
                    {label}
                    {optional && <span className="text-caption font-normal text-muted">optioneel</span>}
                </BaseField.Label>
            )}
            {children}
            {description && !error && <BaseField.Description className="text-caption text-muted">{description}</BaseField.Description>}
            {error && (
                <BaseField.Error match className="flex items-center gap-1 text-caption font-semibold text-danger">
                    {error}
                </BaseField.Error>
            )}
        </BaseField.Root>
    );
}
