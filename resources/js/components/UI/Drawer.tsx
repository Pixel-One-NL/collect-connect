import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Button from './Button';
import { backdropClasses } from './Dialog';

export type DrawerSide = 'left' | 'right' | 'bottom';

export type DrawerProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Runs once the open or close transition is done. */
    onOpenChangeComplete?: (open: boolean) => void;
    /** Return false to leave focus alone after closing, e.g. when another dialog takes over. */
    finalFocus?: () => boolean;
    trigger?: ReactElement;
    side?: DrawerSide;
    title: ReactNode;
    /** Hide the visible title (it stays available to screen readers). */
    hideTitle?: boolean;
    /** Extra content in the header row, next to the title. */
    headerActions?: ReactNode;
    /** Replaces the default title row entirely. */
    header?: ReactNode;
    footer?: ReactNode;
    className?: string;
    bodyClassName?: string;
    children: ReactNode;
};

const viewport: Record<DrawerSide, string> = {
    left: 'justify-start',
    right: 'justify-end',
    bottom: 'items-end',
};

const popup: Record<DrawerSide, string> = {
    left: 'h-full w-[min(24rem,calc(100vw-3rem))] [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:[transform:translateX(-100%)] data-ending-style:[transform:translateX(-100%)]',
    right: 'h-full w-[min(28rem,calc(100vw-3rem))] [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:[transform:translateX(100%)] data-ending-style:[transform:translateX(100%)]',
    bottom: 'max-h-[85dvh] w-full rounded-t-md [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:[transform:translateY(100%)] data-ending-style:[transform:translateY(100%)]',
};

const swipe: Record<DrawerSide, 'left' | 'right' | 'down'> = { left: 'left', right: 'right', bottom: 'down' };

/** Side sheet (cart, mobile menu, filters) with swipe-to-dismiss. */
export default function Drawer({
    open,
    onOpenChange,
    onOpenChangeComplete,
    finalFocus,
    trigger,
    side = 'right',
    title,
    hideTitle,
    headerActions,
    header,
    footer,
    className,
    bodyClassName,
    children,
}: DrawerProps) {
    return (
        <BaseDrawer.Root open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} swipeDirection={swipe[side]}>
            {trigger && <BaseDrawer.Trigger render={trigger} />}
            <BaseDrawer.Portal>
                <BaseDrawer.Backdrop className={cn(backdropClasses, 'data-swiping:duration-0')} />
                <BaseDrawer.Viewport className={cn('fixed inset-0 z-50 flex', viewport[side])}>
                    <BaseDrawer.Popup
                        finalFocus={finalFocus}
                        className={cn(
                            'flex flex-col bg-surface shadow-float outline-none transition-transform duration-(--duration-slow) data-swiping:duration-0 data-swiping:select-none',
                            popup[side],
                            className,
                        )}
                    >
                        {header ?? (
                            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                                <BaseDrawer.Title className={cn('min-w-0 flex-1 text-h3 text-ink', hideTitle && 'sr-only')}>{title}</BaseDrawer.Title>
                                {hideTitle && <span className="flex-1" />}
                                {headerActions}
                                <BaseDrawer.Close render={<Button variant="quiet" size="sm" iconOnly aria-label="Sluiten" />}>
                                    <XIcon size={18} />
                                </BaseDrawer.Close>
                            </div>
                        )}
                        <BaseDrawer.Content className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', bodyClassName)}>{children}</BaseDrawer.Content>
                        {footer && <div className="border-t border-line bg-surface px-4 py-3">{footer}</div>}
                    </BaseDrawer.Popup>
                </BaseDrawer.Viewport>
            </BaseDrawer.Portal>
        </BaseDrawer.Root>
    );
}

export const DrawerTitle = BaseDrawer.Title;
export const DrawerClose = BaseDrawer.Close;
