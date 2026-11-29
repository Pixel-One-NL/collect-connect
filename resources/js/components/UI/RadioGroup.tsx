import { Radio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type RadioGroupProps<V extends string = string> = {
    value?: V | null;
    defaultValue?: V;
    onValueChange?: (value: V) => void;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    className?: string;
    children: ReactNode;
};

/** Radio group with arrow-key navigation. Use `RadioItem` or `RadioCard` children. */
export default function RadioGroup<V extends string = string>({ onValueChange, className, children, ...props }: RadioGroupProps<V>) {
    return (
        <BaseRadioGroup
            className={cn('flex flex-col gap-2', className)}
            onValueChange={(value) => onValueChange?.(value as V)}
            {...props}
        >
            {children}
        </BaseRadioGroup>
    );
}

const dotClasses =
    'flex size-4.5 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface transition-colors duration-(--duration-fast) ' +
    'data-checked:border-primary data-checked:bg-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** A plain radio with a label. */
export function RadioItem({ value, label, disabled, className }: { value: string; label: ReactNode; disabled?: boolean; className?: string }) {
    const labelId = useId();

    return (
        <label className={cn('flex cursor-pointer items-center gap-2.5 text-body text-ink', disabled && 'cursor-not-allowed opacity-50', className)}>
            <Radio.Root value={value} disabled={disabled} aria-labelledby={labelId} className={dotClasses}>
                <Radio.Indicator keepMounted className="size-1.5 rounded-full bg-white transition-transform duration-(--duration-fast) data-unchecked:scale-0" />
            </Radio.Root>
            <span id={labelId}>{label}</span>
        </label>
    );
}

/** Selectable card for shipping, payment and similar choices. */
export function RadioCard({ value, disabled, className, children }: { value: string; disabled?: boolean; className?: string; children: ReactNode }) {
    return (
        <Radio.Root
            value={value}
            disabled={disabled}
            nativeButton
            render={<button type="button" />}
            className={cn(
                'group relative flex w-full cursor-pointer rounded-lg border border-line bg-surface p-4 text-left',
                'transition-[border-color,box-shadow,background-color] duration-(--duration-fast) hover:border-line-strong',
                'outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
                'data-checked:border-primary data-checked:bg-tint/40 data-checked:ring-1 data-checked:ring-primary',
                'data-disabled:cursor-not-allowed data-disabled:opacity-50',
                className,
            )}
        >
            <span className="min-w-0 flex-1 pr-6">{children}</span>
            <Radio.Indicator keepMounted className="absolute right-3 top-3 flex text-primary transition-[opacity,transform] duration-(--duration-fast) data-unchecked:scale-75 data-unchecked:opacity-0">
                <CheckCircleIcon size={20} weight="fill" />
            </Radio.Indicator>
        </Radio.Root>
    );
}
