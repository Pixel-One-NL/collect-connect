import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import IconTile from './IconTile';

export type Stat = { icon: ReactNode; label: ReactNode; value: ReactNode };

/** Row of key figures, e.g. "13.613 onderdelen op voorraad". */
export default function Stats({ items, className }: { items: Stat[]; className?: string }) {
    return (
        <dl className={cn('grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-4 shadow-raised lg:grid-cols-4', className)}>
            {items.map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                    <IconTile>{item.icon}</IconTile>
                    <div className="flex flex-col-reverse">
                        <dt className="text-caption text-muted">{item.label}</dt>
                        <dd className="text-h3 font-bold tabular-nums text-ink">{item.value}</dd>
                    </div>
                </div>
            ))}
        </dl>
    );
}
