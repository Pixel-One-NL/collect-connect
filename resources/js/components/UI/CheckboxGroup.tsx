import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type CheckboxGroupProps = {
    value: string[];
    onValueChange: (value: string[]) => void;
    /** Every value in the group; required when a `parent` checkbox selects all. */
    allValues?: string[];
    disabled?: boolean;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    className?: string;
    children: ReactNode;
};

/** Shared state for a list of checkboxes (multi-select filters, cart selection). */
export default function CheckboxGroup({ className, children, ...props }: CheckboxGroupProps) {
    return (
        <BaseCheckboxGroup className={cn('flex flex-col gap-2', className)} {...props}>
            {children}
        </BaseCheckboxGroup>
    );
}
