import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { Link, usePage } from '@inertiajs/react';
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown';

import { LinkArrow } from '@/components/UI/SectionHeading';
import { cn } from '@/lib/cn';
import type { NavigationItem } from '@/types';

const itemClasses =
    'inline-flex h-10 cursor-pointer items-center gap-1 rounded-md px-3 text-body font-semibold text-ink transition-colors duration-(--duration-fast) ' +
    'hover:bg-surface-soft hover:text-primary outline-none focus-visible:outline-2 focus-visible:outline-primary data-popup-open:text-primary aria-[current=page]:text-primary';

function isCurrent(href: string | null | undefined, url: string): boolean {
    if (!href) {
        return false;
    }
    const path = url.split('?')[0];
    return href === '/' ? path === '/' : path.startsWith(href.split('?')[0]);
}

/** Desktop main navigation row; items with children open a panel of sub links. */
export default function MainNav() {
    const { navigation, url } = usePage().props as unknown as { navigation: NavigationItem[]; url: string } & Record<string, unknown>;
    const currentUrl = usePage().url;

    return (
        <NavigationMenu.Root aria-label="Hoofdmenu" className="hidden md:block">
            <NavigationMenu.List className="flex items-center gap-1">
                {navigation.map((item) =>
                    item.children?.length ? (
                        <NavigationMenu.Item key={item.id}>
                            <NavigationMenu.Trigger className={itemClasses}>
                                {item.label}
                                <NavigationMenu.Icon className="flex transition-transform duration-(--duration-base) data-popup-open:rotate-180">
                                    <CaretDownIcon size={12} weight="bold" />
                                </NavigationMenu.Icon>
                            </NavigationMenu.Trigger>
                            <NavigationMenu.Content className="w-[min(48rem,calc(100vw-4rem))] p-5 transition-opacity duration-(--duration-base) data-starting-style:opacity-0 data-ending-style:opacity-0">
                                <ul className="grid grid-cols-2 gap-x-6 gap-y-1 lg:grid-cols-3">
                                    {item.children.map((child) => (
                                        <li key={child.id}>
                                            <NavigationMenu.Link
                                                render={<Link href={child.href ?? '#'} />}
                                                className="block rounded-md px-2 py-1.5 text-body text-text outline-none transition-colors duration-(--duration-fast) hover:bg-tint hover:text-primary focus-visible:bg-tint"
                                            >
                                                {child.label}
                                            </NavigationMenu.Link>
                                        </li>
                                    ))}
                                </ul>
                                {item.href && (
                                    <div className="mt-4 border-t border-line pt-3">
                                        <LinkArrow href={item.href}>Alle {item.label.toLowerCase()}</LinkArrow>
                                    </div>
                                )}
                            </NavigationMenu.Content>
                        </NavigationMenu.Item>
                    ) : (
                        <NavigationMenu.Item key={item.id}>
                            <NavigationMenu.Link
                                render={<Link href={item.href ?? '#'} />}
                                aria-current={isCurrent(item.href, currentUrl ?? url) ? 'page' : undefined}
                                className={itemClasses}
                            >
                                {item.label}
                            </NavigationMenu.Link>
                        </NavigationMenu.Item>
                    ),
                )}
            </NavigationMenu.List>

            <NavigationMenu.Portal>
                <NavigationMenu.Positioner sideOffset={8} align="start" collisionPadding={16} className="z-40 transition-[top,left] duration-(--duration-base) data-instant:transition-none">
                    <NavigationMenu.Popup
                        className={cn(
                            'relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) overflow-hidden rounded-xl border border-line bg-surface shadow-float',
                            'transition-[opacity,transform,width,height] duration-(--duration-base)',
                            'data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0',
                        )}
                    >
                        <NavigationMenu.Viewport className="relative h-full w-full overflow-hidden" />
                    </NavigationMenu.Popup>
                </NavigationMenu.Positioner>
            </NavigationMenu.Portal>
        </NavigationMenu.Root>
    );
}
