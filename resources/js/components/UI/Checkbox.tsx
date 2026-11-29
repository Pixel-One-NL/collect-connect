import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { MinusIcon } from '@phosphor-icons/react/dist/csr/Minus';
import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type CheckboxProps = {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    indeterminate?: boolean;
    /** Marks this as the "select all" checkbox inside a CheckboxGroup. */
    parent?: boolean;
    value?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    label?: ReactNode;
    /** Muted text after the label, e.g. a result count. */
    count?: ReactNode;
    'aria-label'?: string;
    className?: string;
};

export const checkboxBoxClasses =
    'flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line-strong bg-surface text-white ' +
    'transition-[background-color,border-color] duration-(--duration-fast) outline-none ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
    'data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary ' +
    'data-invalid:border-danger data-disabled:cursor-not-allowed data-disabled:opacity-50';

/** Checkbox with optional label and count. */
export default function Checkbox({ label, count, className, indeterminate, ...props }: CheckboxProps) {
    const labelId = useId();
    const box = (
        <BaseCheckbox.Root indeterminate={indeterminate} className={checkboxBoxClasses} aria-labelledby={label && !props['aria-label'] ? labelId : undefined} {...props}>
            <BaseCheckbox.Indicator
                keepMounted
                className="flex transition-[opacity,transform] duration-(--duration-fast) data-unchecked:scale-75 data-unchecked:opacity-0"
                render={(indicatorProps, state) => (
                    <span {...indicatorProps}>{state.indeterminate ? <MinusIcon size={12} weight="bold" /> : <CheckIcon size={12} weight="bold" />}</span>
                )}
            />
        </BaseCheckbox.Root>
    );

    if (!label) {
        return <span className={cn('inline-flex', className)}>{box}</span>;
    }

    return (
        <label className={cn('flex cursor-pointer items-start gap-2.5 text-body text-ink', className)}>
            <span className="flex h-5 items-center">{box}</span>
            <span id={labelId} className="min-w-0 flex-1">{label}</span>
            {count !== undefined && <span className="text-caption tabular-nums text-muted">{count}</span>}
        </label>
    );
}
