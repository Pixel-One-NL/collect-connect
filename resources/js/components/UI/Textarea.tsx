import { Field as BaseField } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Field, { controlClasses } from './Field';

export type TextareaProps = ComponentProps<'textarea'> & {
    label?: ReactNode;
    description?: ReactNode;
    error?: string | null;
    optional?: boolean;
    /** Shows "12/300" under the field when `maxLength` is set. */
    showCount?: boolean;
};

export default function Textarea({ label, description, error, optional, showCount, className, name, maxLength, value, disabled, ...props }: TextareaProps) {
    const length = typeof value === 'string' ? value.length : 0;

    return (
        <Field label={label} description={description} error={error} optional={optional} name={name} disabled={disabled} className={className}>
            <BaseField.Control
                name={name}
                value={value as string | undefined}
                render={<textarea maxLength={maxLength} rows={4} {...props} />}
                className={cn(controlClasses, 'h-auto min-h-24 resize-y py-2')}
            />
            {showCount && maxLength && (
                <span className="self-end text-caption text-muted" aria-live="polite">
                    {length}/{maxLength}
                </span>
            )}
        </Field>
    );
}
