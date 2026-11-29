import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Scrollable region with a slim custom scrollbar (cart lines, filter drawer, search panel). */
export default function ScrollArea({ className, viewportClassName, children }: { className?: string; viewportClassName?: string; children: ReactNode }) {
    return (
        <BaseScrollArea.Root className={cn('relative min-h-0', className)}>
            <BaseScrollArea.Viewport className={cn('h-full overscroll-contain outline-none focus-visible:outline-2 focus-visible:outline-primary', viewportClassName)}>
                {children}
            </BaseScrollArea.Viewport>
            <BaseScrollArea.Scrollbar className="m-0.5 flex w-1.5 justify-center rounded-full opacity-0 transition-opacity duration-(--duration-base) data-hovering:opacity-100 data-scrolling:opacity-100">
                <BaseScrollArea.Thumb className="w-full rounded-full bg-line-strong/60" />
            </BaseScrollArea.Scrollbar>
        </BaseScrollArea.Root>
    );
}
