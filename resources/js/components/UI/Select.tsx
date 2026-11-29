import { Field as BaseField } from '@base-ui/react/field';
import { Select as BaseSelect } from '@base-ui/react/select';
import { CaretUpDownIcon } from '@phosphor-icons/react/dist/csr/CaretUpDown';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Field from './Field';
import { popupMotion } from './motion';

export type SelectOption<V extends string = string> = { value: V; label: ReactNode; disabled?: boolean };

export type SelectProps<V extends string = string> = {
    options: SelectOption<V>[];
    value?: V | null;
    defaultValue?: V | null;
    onValueChange?: (value: V) => void;
    label?: ReactNode;
    description?: ReactNode;
    error?: string | null;
    optional?: boolean;
    hideLabel?: boolean;
    placeholder?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    size?: 'sm' | 'md';
    className?: string;
    triggerClassName?: string;
};

/** Accessible custom select with a styled popup list. */
export default function Select<V extends string = string>({
    options,
    value,
    defaultValue,
    onValueChange,
    label,
    description,
    error,
    optional,
    hideLabel,
    placeholder = 'Maak een keuze',
    name,
    disabled,
    required,
    size = 'md',
    className,
    triggerClassName,
}: SelectProps<V>) {
    const items = options.map((option) => ({ value: option.value, label: option.label }));

    return (
        <Field label={label} description={description} error={error} optional={optional} hideLabel={hideLabel} name={name} disabled={disabled} className={className}>
            <BaseSelect.Root<V>
                items={items}
                value={value}
                defaultValue={defaultValue}
                onValueChange={(next) => next !== null && onValueChange?.(next)}
                name={name}
                disabled={disabled}
                required={required}
            >
                <BaseField.Control
                    render={
                        <BaseSelect.Trigger
                            className={cn(
                                'flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 text-left text-body text-ink',
                                'transition-[border-color,box-shadow] duration-(--duration-fast) outline-none hover:border-line-strong',
                                'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 data-popup-open:border-primary data-invalid:border-danger',
                                'data-disabled:cursor-not-allowed data-disabled:bg-surface-soft data-disabled:text-muted',
                                size === 'sm' ? 'h-8' : 'h-9',
                                triggerClassName,
                            )}
                        />
                    }
                >
                    <BaseSelect.Value className="truncate data-placeholder:text-muted" placeholder={placeholder} />
                    <BaseSelect.Icon className="flex text-muted">
                        <CaretUpDownIcon size={14} />
                    </BaseSelect.Icon>
                </BaseField.Control>
                <BaseSelect.Portal>
                    <BaseSelect.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
                        <BaseSelect.Popup
                            className={cn(
                                'max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-float outline-none',
                                popupMotion,
                            )}
                        >
                            <BaseSelect.List>
                                {options.map((option) => (
                                    <BaseSelect.Item
                                        key={option.value}
                                        value={option.value}
                                        disabled={option.disabled}
                                        className="flex cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-2 text-body text-ink outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-tint data-selected:font-semibold"
                                    >
                                        <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                                        <BaseSelect.ItemIndicator className="flex text-primary">
                                            <CheckIcon size={14} weight="bold" />
                                        </BaseSelect.ItemIndicator>
                                    </BaseSelect.Item>
                                ))}
                            </BaseSelect.List>
                        </BaseSelect.Popup>
                    </BaseSelect.Positioner>
                </BaseSelect.Portal>
            </BaseSelect.Root>
        </Field>
    );
}
