import { Popover as BasePopover } from '@base-ui/react/popover';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { popupMotion } from './motion';

export type PopoverProps = {
    trigger: ReactElement;
    title?: ReactNode;
    side?: 'top' | 'bottom' | 'left' | 'right';
    className?: string;
    children: ReactNode;
};

/** Small floating panel with extra info, e.g. "Waar vind ik het onderdeelnummer?". */
export default function Popover({ trigger, title, side = 'bottom', className, children }: PopoverProps) {
    return (
        <BasePopover.Root>
            <BasePopover.Trigger render={trigger} />
            <BasePopover.Portal>
                <BasePopover.Positioner sideOffset={8} side={side} className="z-50">
                    <BasePopover.Popup
                        className={cn('max-w-xs origin-(--transform-origin) rounded-lg border border-line bg-surface p-4 text-body text-text shadow-float outline-none', popupMotion, className)}
                    >
                        {title && <BasePopover.Title className="mb-1 text-h4 text-ink">{title}</BasePopover.Title>}
                        <BasePopover.Description render={<div />}>{children}</BasePopover.Description>
                    </BasePopover.Popup>
                </BasePopover.Positioner>
            </BasePopover.Portal>
        </BasePopover.Root>
    );
}
