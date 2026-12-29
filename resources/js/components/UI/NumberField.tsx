import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { MinusIcon } from '@phosphor-icons/react/dist/csr/Minus';
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus';

import { cn } from '@/lib/cn';

export type NumberFieldProps = {
    value?: number | null;
    defaultValue?: number;
    onValueChange?: (value: number | null) => void;
    /** Fires once the user commits a value (blur, enter, stepper click). */
    onValueCommitted?: (value: number | null) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    name?: string;
    id?: string;
    size?: 'sm' | 'md' | 'lg';
    /** Accessible name, e.g. "Aantal Plate 1 x 1". */
    'aria-label'?: string;
    /** Hide the −/+ buttons (plain numeric input). */
    hideButtons?: boolean;
    className?: string;
};

const heights = { sm: 'h-8', md: 'h-9', lg: 'h-11' };
const buttonClass =
    'flex w-8 shrink-0 cursor-pointer items-center justify-center text-ink transition-colors duration-(--duration-fast) ' +
    'hover:bg-surface-soft disabled:cursor-not-allowed disabled:text-muted/50 data-disabled:cursor-not-allowed data-disabled:text-muted/50';

/** Quantity stepper with −/+ buttons, clamped to `min` / `max`. */
export default function NumberField({
    size = 'md',
    min = 1,
    max,
    step = 1,
    hideButtons = false,
    className,
    'aria-label': ariaLabel,
    ...props
}: NumberFieldProps) {
    return (
        <BaseNumberField.Root min={min} max={max} step={step} format={{ maximumFractionDigits: 0 }} className={cn('inline-flex', className)} {...props}>
            <BaseNumberField.Group
                className={cn(
                    'flex w-full overflow-hidden rounded-md border border-line-strong bg-surface transition-[border-color,box-shadow] duration-(--duration-fast)',
                    'focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
                    heights[size],
                )}
            >
                {!hideButtons && (
                    <BaseNumberField.Decrement className={cn(buttonClass, 'border-r border-line')} aria-label="Eén minder">
                        <MinusIcon size={14} weight="bold" />
                    </BaseNumberField.Decrement>
                )}
                <BaseNumberField.Input
                    aria-label={ariaLabel}
                    className="w-full min-w-10 bg-transparent px-1 text-center text-body font-semibold tabular-nums text-ink outline-none"
                />
                {!hideButtons && (
                    <BaseNumberField.Increment className={cn(buttonClass, 'border-l border-line')} aria-label="Eén meer">
                        <PlusIcon size={14} weight="bold" />
                    </BaseNumberField.Increment>
                )}
            </BaseNumberField.Group>
        </BaseNumberField.Root>
    );
}
