import { Field as BaseField } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Field, { controlClasses } from './Field';

export type InputProps = Omit<ComponentProps<'input'>, 'size'> & {
    label?: ReactNode;
    description?: ReactNode;
    error?: string | null;
    optional?: boolean;
    hideLabel?: boolean;
    size?: 'sm' | 'md' | 'lg';
    /** Element shown inside the control on the left, e.g. a search icon. */
    leading?: ReactNode;
    /** Element shown inside the control on the right, e.g. a clear button. */
    trailing?: ReactNode;
    /** Classes for the wrapper. */
    className?: string;
    inputClassName?: string;
};

const heights = { sm: 'h-8', md: 'h-9', lg: 'h-11 text-body-lg' };

/** Labelled text input with description and inline validation message. */
export default function Input({
    label,
    description,
    error,
    optional,
    hideLabel,
    size = 'md',
    leading,
    trailing,
    className,
    inputClassName,
    name,
    disabled,
    ...props
}: InputProps) {
    const control = (
        <BaseField.Control
            name={name}
            className={cn(controlClasses, heights[size], leading ? 'pl-9' : undefined, trailing ? 'pr-9' : undefined, inputClassName)}
            {...props}
        />
    );

    return (
        <Field label={label} description={description} error={error} optional={optional} hideLabel={hideLabel} name={name} disabled={disabled} className={className}>
            {leading || trailing ? (
                <div className="relative flex items-center">
                    {leading && <span className="pointer-events-none absolute left-3 flex text-muted">{leading}</span>}
                    {control}
                    {trailing && <span className="absolute right-1.5 flex">{trailing}</span>}
                </div>
            ) : (
                control
            )}
        </Field>
    );
}
