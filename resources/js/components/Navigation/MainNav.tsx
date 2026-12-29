import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { Link, usePage } from '@inertiajs/react';
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown';

import type { NavigationItem } from '@/types';

import PartsPanel from './PartsPanel';

const itemClasses =
    'inline-flex h-11 cursor-pointer items-center gap-1.5 px-4 text-body-lg font-semibold text-white transition-colors duration-(--duration-fast) outline-none ' +
    'hover:bg-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current ' +
    // The current page is a drawer label: it takes the colour of the page opening below it.
    'aria-[current=page]:bg-tint aria-[current=page]:text-ink data-popup-open:bg-surface data-popup-open:text-ink';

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
            <NavigationMenu.List className="-ml-4 flex items-center">
                {navigation.map((item) =>
                    item.children?.length ? (
                        <NavigationMenu.Item key={item.id}>
                            <NavigationMenu.Trigger className={itemClasses}>
                                {item.label}
                                <NavigationMenu.Icon className="flex transition-transform duration-(--duration-base) data-popup-open:rotate-180">
                                    <CaretDownIcon size={12} weight="bold" />
                                </NavigationMenu.Icon>
                            </NavigationMenu.Trigger>
                            {item.children.some((child) => child.children) ? (
                                <NavigationMenu.Content className="max-h-[calc(100dvh-8rem)] w-[min(81.5rem,calc(100vw-1rem))] overflow-y-auto px-4 pb-7 pt-5">
                                    <PartsPanel item={item} />
                                </NavigationMenu.Content>
                            ) : (
                                <NavigationMenu.Content className="max-h-[calc(100dvh-8rem)] w-[min(66rem,calc(100vw-3rem))] overflow-y-auto p-6">
                                    {item.href && (
                                        <NavigationMenu.Link render={<Link href={item.href} />} className="mb-3 inline-block text-body-lg font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
                                            Alle {item.label.toLowerCase()}
                                        </NavigationMenu.Link>
                                    )}
                                    <ul className="columns-3 gap-x-8 lg:columns-4">
                                        {item.children.map((child) => (
                                            <li key={child.id} className="break-inside-avoid">
                                                <NavigationMenu.Link render={<Link href={child.href ?? '#'} />} className="block py-1 text-body text-ink underline-offset-4 hover:text-primary hover:underline">
                                                    {child.label}
                                                </NavigationMenu.Link>
                                            </li>
                                        ))}
                                    </ul>
                                </NavigationMenu.Content>
                            )}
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
                <NavigationMenu.Positioner sideOffset={0} align="start" collisionPadding={8} className="z-40 transition-[top,left] duration-(--duration-base) data-instant:transition-none">
                    <NavigationMenu.Popup
                        className="relative h-(--popup-height) w-(--popup-width) overflow-hidden rounded-b-md bg-surface shadow-float transition-opacity duration-(--duration-fast) data-ending-style:opacity-0 data-starting-style:opacity-0"
                    >
                        <NavigationMenu.Viewport className="relative h-full w-full overflow-hidden" />
                    </NavigationMenu.Popup>
                </NavigationMenu.Positioner>
            </NavigationMenu.Portal>
        </NavigationMenu.Root>
    );
}
