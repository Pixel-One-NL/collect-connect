import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type ToggleOption<V extends string = string> = {
    value: V;
    label: ReactNode;
    /** Accessible name when `label` is only an icon. */
    'aria-label'?: string;
};

export type ToggleGroupProps<V extends string = string> = {
    options: ToggleOption<V>[];
    value: V[];
    onValueChange: (value: V[]) => void;
    multiple?: boolean;
    size?: 'sm' | 'md';
    'aria-label'?: string;
    className?: string;
    itemClassName?: string;
};

/** Segmented control, e.g. grid / list view or quantity presets. */
export default function ToggleGroup<V extends string = string>({
    options,
    value,
    onValueChange,
    multiple = false,
    size = 'md',
    className,
    itemClassName,
    ...props
}: ToggleGroupProps<V>) {
    return (
        <BaseToggleGroup
            value={value}
            onValueChange={(next) => onValueChange(next as V[])}
            multiple={multiple}
            className={cn('inline-flex gap-1 rounded-md border border-line bg-surface p-0.5', className)}
            {...props}
        >
            {options.map((option) => (
                <Toggle
                    key={option.value}
                    value={option.value}
                    aria-label={option['aria-label']}
                    className={cn(
                        'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm px-2.5 font-semibold text-muted transition-colors duration-(--duration-fast)',
                        'hover:bg-surface-soft hover:text-ink outline-none focus-visible:outline-2 focus-visible:outline-primary',
                        'data-pressed:bg-tint data-pressed:text-primary',
                        size === 'sm' ? 'h-7 text-caption' : 'h-8 text-body',
                        itemClassName,
                    )}
                >
                    {option.label}
                </Toggle>
            ))}
        </BaseToggleGroup>
    );
}
