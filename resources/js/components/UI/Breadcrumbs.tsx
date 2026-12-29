import { Link } from '@inertiajs/react';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import CategoryMark from './CategoryMark';

export type Crumb = { label: ReactNode; href?: string };

/** Breadcrumb trail; the last crumb is the current page. */
export default function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
    return (
        <nav aria-label="Kruimelpad" className={cn('text-caption text-muted', className)}>
            <ol className="flex flex-wrap items-center gap-1">
                {items.map((item, index) => {
                    const last = index === items.length - 1;
                    return (
                        <li key={index} className="flex items-center gap-1">
                            {item.href && !last ? (
                                <Link href={item.href} className="text-text hover:text-primary">
                                    {item.label}
                                </Link>
                            ) : (
                                <span aria-current={last ? 'page' : undefined} className={last ? 'text-ink' : undefined}>
                                    {item.label}
                                </span>
                            )}
                            {!last && <CaretRightIcon size={12} aria-hidden="true" />}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

/** Crumb label for a part category group, with its brick. */
export function GroupCrumb({ name, color }: { name: string; color: string | null }) {
    return (
        <span className="inline-flex items-center gap-1.5">
            <CategoryMark color={color} size="h-2.5 w-[0.78125rem]" />
            {name}
        </span>
    );
}
