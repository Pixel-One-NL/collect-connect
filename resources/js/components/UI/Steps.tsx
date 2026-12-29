import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type StepItem = { title: ReactNode; text?: ReactNode };

/** Numbered explanation steps ("1 Zoek je set, 2 …"). `card` puts every step on its own white tile, for coloured bands. */
export default function Steps({ items, look = 'plain', className }: { items: StepItem[]; look?: 'plain' | 'card'; className?: string }) {
    const card = look === 'card';

    return (
        <ol className={cn('flex flex-col', card ? 'gap-3' : 'gap-4', className)}>
            {items.map((item, index) => (
                <li key={index} className={cn('flex gap-3', card && 'items-center rounded-md bg-surface px-4 py-3.5')}>
                    <span
                        aria-hidden="true"
                        className={cn('flex shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-white', card ? 'size-9 text-body' : 'size-7 text-caption')}
                    >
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
