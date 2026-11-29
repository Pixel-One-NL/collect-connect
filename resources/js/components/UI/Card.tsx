import type { ComponentProps, ElementType, ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type CardProps<T extends ElementType = 'div'> = {
    as?: T;
    /** Raise on hover (for cards that are links). */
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
                'rounded-lg border border-line bg-surface shadow-card',
                interactive && 'transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised',
                padded && 'p-4 sm:p-6',
                className,
            )}
            {...props}
        >
            {children}
        </Component>
    );
}
