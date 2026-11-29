import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type TabItem<V extends string = string> = { value: V; label: ReactNode; panel?: ReactNode };

export type TabsProps<V extends string = string> = {
    items: TabItem<V>[];
    value?: V;
    defaultValue?: V;
    onValueChange?: (value: V) => void;
    /** `pill` = rounded segmented look (hero), `line` = underline (content). */
    look?: 'pill' | 'line';
    'aria-label'?: string;
    className?: string;
    listClassName?: string;
};

/** Tabs with a sliding indicator. Panels render only for items with a `panel`. */
export default function Tabs<V extends string = string>({
    items,
    value,
    defaultValue,
    onValueChange,
    look = 'line',
    className,
    listClassName,
    ...props
}: TabsProps<V>) {
    const pill = look === 'pill';

    return (
        <BaseTabs.Root
            value={value}
            defaultValue={defaultValue ?? items[0]?.value}
            onValueChange={(next) => onValueChange?.(next as V)}
            className={className}
        >
            <BaseTabs.List
                {...props}
                className={cn(
                    'relative z-0 flex',
                    pill ? 'inline-flex gap-1 rounded-full bg-surface p-1 shadow-card' : 'gap-4 border-b border-line',
                    listClassName,
                )}
            >
                {items.map((item) => (
                    <BaseTabs.Tab
                        key={item.value}
                        value={item.value}
                        className={cn(
                            'relative cursor-pointer whitespace-nowrap font-semibold text-muted transition-colors duration-(--duration-fast) outline-none',
                            'hover:text-ink focus-visible:outline-2 focus-visible:outline-primary data-active:text-ink',
                            pill ? 'h-8 rounded-full px-4 text-body data-active:text-white' : 'h-10 text-body',
                        )}
                    >
                        {item.label}
                    </BaseTabs.Tab>
                ))}
                <BaseTabs.Indicator
                    className={cn(
                        'absolute left-(--active-tab-left) w-(--active-tab-width) transition-[left,width] duration-(--duration-base)',
                        pill ? 'top-1 -z-10 h-8 rounded-full bg-primary' : 'bottom-0 h-0.5 bg-primary',
                    )}
                />
            </BaseTabs.List>
            {items.map(
                (item) =>
                    item.panel && (
                        <BaseTabs.Panel key={item.value} value={item.value} className="outline-none data-hidden:hidden">
                            {item.panel}
                        </BaseTabs.Panel>
                    ),
            )}
        </BaseTabs.Root>
    );
}
