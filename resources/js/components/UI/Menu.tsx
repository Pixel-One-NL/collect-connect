import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { popupMotion } from './motion';

export type MenuEntry =
    | { type?: 'item'; label: ReactNode; icon?: ReactNode; hint?: ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean }
    | { type: 'link'; label: ReactNode; icon?: ReactNode; href: string }
    | { type: 'separator' };

export type MenuProps = {
    trigger: ReactElement;
    items: MenuEntry[];
    align?: 'start' | 'center' | 'end';
};

const itemClasses =
    'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-body text-ink outline-none select-none ' +
    'data-highlighted:bg-surface-soft data-disabled:cursor-not-allowed data-disabled:opacity-50';

/** Dropdown of actions, e.g. the cart's "Meer acties". */
export default function Menu({ trigger, items, align = 'end' }: MenuProps) {
    return (
        <BaseMenu.Root>
            <BaseMenu.Trigger render={trigger} />
            <BaseMenu.Portal>
                <BaseMenu.Positioner sideOffset={6} align={align} className="z-50 outline-none">
                    <BaseMenu.Popup className={cn('min-w-52 origin-(--transform-origin) rounded-lg border border-line bg-surface p-1 shadow-float outline-none', popupMotion)}>
                        {items.map((entry, index) => {
                            if (entry.type === 'separator') {
                                return <BaseMenu.Separator key={index} className="my-1 h-px bg-line" />;
                            }

                            if (entry.type === 'link') {
                                return (
                                    <BaseMenu.LinkItem key={index} href={entry.href} className={itemClasses}>
                                        {entry.icon && <span className="flex text-muted">{entry.icon}</span>}
                                        {entry.label}
                                    </BaseMenu.LinkItem>
                                );
                            }

                            return (
                                <BaseMenu.Item
                                    key={index}
                                    onClick={entry.onClick}
                                    disabled={entry.disabled}
                                    className={cn(itemClasses, entry.danger && 'text-danger data-highlighted:bg-danger-soft')}
                                >
                                    {entry.icon && <span className={cn('flex', entry.danger ? 'text-danger' : 'text-muted')}>{entry.icon}</span>}
                                    <span className="flex flex-col">
                                        {entry.label}
                                        {entry.hint && <small className="text-caption text-muted">{entry.hint}</small>}
                                    </span>
                                </BaseMenu.Item>
                            );
                        })}
                    </BaseMenu.Popup>
                </BaseMenu.Positioner>
            </BaseMenu.Portal>
        </BaseMenu.Root>
    );
}
