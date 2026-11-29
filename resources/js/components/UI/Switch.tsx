import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type SwitchProps = {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    label?: ReactNode;
    description?: ReactNode;
    name?: string;
    disabled?: boolean;
    'aria-label'?: string;
    className?: string;
};

/** On/off toggle, e.g. "Alleen op voorraad". */
export default function Switch({ label, description, className, ...props }: SwitchProps) {
    const labelId = useId();
    const control = (
        <BaseSwitch.Root
            className={cn(
                'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full bg-line-strong/60 p-0.5 transition-colors duration-(--duration-fast)',
                'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                'data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50',
            )}
            aria-labelledby={label && !props['aria-label'] ? labelId : undefined}
            {...props}
        >
            <BaseSwitch.Thumb className="size-4 rounded-full bg-white shadow-card transition-transform duration-(--duration-fast) data-checked:translate-x-4" />
        </BaseSwitch.Root>
    );

    if (!label) {
        return control;
    }

    return (
        <label className={cn('flex cursor-pointer items-start gap-3 text-body text-ink', className)}>
            <span className="flex h-5 items-center">{control}</span>
            <span className="flex flex-col">
                <span id={labelId} className="font-medium">{label}</span>
                {description && <span className="text-caption text-muted">{description}</span>}
            </span>
        </label>
    );
}
