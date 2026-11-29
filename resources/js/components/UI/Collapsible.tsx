import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type CollapsibleProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Trigger contents; receives the open state. */
    trigger: (open: boolean) => ReactNode;
    triggerClassName?: string;
    className?: string;
    panelClassName?: string;
    children: ReactNode;
};

/** A single show / hide region ("Factuuradres is anders", "Toon alle kleuren"). */
export default function Collapsible({ open, defaultOpen, onOpenChange, trigger, triggerClassName, className, panelClassName, children }: CollapsibleProps) {
    return (
        <BaseCollapsible.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} className={className}>
            <BaseCollapsible.Trigger
                className={cn('group cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary', triggerClassName)}
                render={(props, state) => <button type="button" {...props}>{trigger(state.open)}</button>}
            />
            <BaseCollapsible.Panel
                className={cn(
                    'h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-(--duration-base)',
                    'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0',
                    panelClassName,
                )}
            >
                {children}
            </BaseCollapsible.Panel>
        </BaseCollapsible.Root>
    );
}
