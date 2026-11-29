import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { popupMotion } from './motion';

export type TooltipProps = {
    label: ReactNode;
    side?: 'top' | 'bottom' | 'left' | 'right';
    children: ReactElement;
};

/** Short visual label for icon-only controls. The control still needs an `aria-label`. */
export default function Tooltip({ label, side = 'top', children }: TooltipProps) {
    return (
        <BaseTooltip.Root>
            <BaseTooltip.Trigger render={children} />
            <BaseTooltip.Portal>
                <BaseTooltip.Positioner sideOffset={6} side={side} className="z-60">
                    <BaseTooltip.Popup className={cn('origin-(--transform-origin) rounded-md bg-ink px-2 py-1 text-caption font-medium text-white shadow-raised', popupMotion)}>
                        {label}
                    </BaseTooltip.Popup>
                </BaseTooltip.Positioner>
            </BaseTooltip.Portal>
        </BaseTooltip.Root>
    );
}

export const TooltipProvider = BaseTooltip.Provider;
