import type { ComponentProps, ElementType, ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type CardProps<T extends ElementType = 'div'> = {
    as?: T;
    /** Blue border on hover (for cards that are links). */
    interactive?: boolean;
    padded?: boolean;
    className?: string;
    children?: ReactNode;
} & Omit<ComponentProps<T>, 'as' | 'className' | 'children'>;

/** White surface with a hairline border. */
export default function Card<T extends ElementType = 'div'>({ as, interactive = false, padded = false, className, children, ...props }: CardProps<T>) {
    const Component = (as ?? 'div') as ElementType;

    return (
        <Component
            className={cn(
                'rounded-md border border-line bg-surface',
                interactive && 'transition-colors duration-(--duration-fast) hover:border-primary',
                padded && 'p-4 sm:p-6',
                className,
            )}
            {...props}
        >
            {children}
        </Component>
    );
}
