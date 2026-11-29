import { Form as BaseForm } from '@base-ui/react/form';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export type FormProps = Omit<ComponentProps<typeof BaseForm>, 'errors' | 'className'> & {
    className?: string;
    /** Server errors keyed by field name (Inertia's `form.errors`). */
    errors?: Record<string, string | undefined>;
};

/**
 * Form wrapper that hands server errors to every `Field` by name, so each
 * control is marked invalid and announces its message.
 */
export default function Form({ errors, className, noValidate = true, ...props }: FormProps) {
    const cleaned = errors
        ? Object.fromEntries(Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1])))
        : undefined;

    return <BaseForm errors={cleaned} noValidate={noValidate} className={cn('flex flex-col gap-4', className)} {...props} />;
}
