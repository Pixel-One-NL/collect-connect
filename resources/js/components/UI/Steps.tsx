import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type StepItem = { title: ReactNode; text?: ReactNode };

/** Numbered explanation steps ("1 Zoek je set, 2 …"). */
export default function Steps({ items, className }: { items: StepItem[]; className?: string }) {
    return (
        <ol className={cn('flex flex-col gap-4', className)}>
            {items.map((item, index) => (
                <li key={index} className="flex gap-3">
                    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-caption font-bold text-white">
                        {index + 1}
                    </span>
                    <span className="flex flex-col">
                        <span className="text-h4 text-ink">{item.title}</span>
                        {item.text && <span className="text-body text-text">{item.text}</span>}
                    </span>
                </li>
            ))}
        </ol>
    );
}
