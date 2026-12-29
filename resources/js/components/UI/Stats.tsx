import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import IconTile from './IconTile';

export type Stat = { icon: ReactNode; label: ReactNode; value: ReactNode };

/** Row of key figures as compartments, e.g. "13.613 onderdelen op voorraad". */
export default function Stats({ items, className }: { items: Stat[]; className?: string }) {
    return (
        <dl className={cn('compartments grid grid-cols-2 lg:grid-cols-4', className)}>
            {items.map((item, index) => (
                <div key={index} className="flex items-center gap-4 border border-tint-line bg-surface p-4 lg:px-6">
                    <span className="hidden sm:block">
                        <IconTile>{item.icon}</IconTile>
                    </span>
                    <div className="flex min-w-0 flex-col-reverse">
                        <dt className="text-body text-muted">{item.label}</dt>
                        <dd className="text-h2 tabular-nums text-ink">{item.value}</dd>
                    </div>
                </div>
            ))}
        </dl>
    );
}
