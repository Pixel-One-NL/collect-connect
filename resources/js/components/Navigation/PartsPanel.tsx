import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';

import CategoryMark from '@/components/UI/CategoryMark';
import { formatNumber } from '@/lib/format';
import type { NavigationItem } from '@/types';

const focus = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Menu panel with the part categories sorted into their colour-marked groups. */
export default function PartsPanel({ item }: { item: NavigationItem }) {
    return (
        <>
            <div className="flex items-baseline justify-between gap-6 border-b border-line pb-3">
                <p className="text-h3 text-ink">{item.label} per soort</p>
                {item.href && (
                    <NavigationMenu.Link render={<Link href={item.href} />} className={`inline-flex items-center gap-2 rounded-sm text-body font-semibold text-primary underline-offset-4 hover:text-primary-hover hover:underline ${focus}`}>
                        Alle {item.count ? `${formatNumber(item.count)} ` : ''}
                        {item.label.toLowerCase()}
                        <ArrowRightIcon size={16} aria-hidden="true" />
                    </NavigationMenu.Link>
                )}
            </div>
            <ul className="mt-5 grid grid-cols-3 gap-x-4 gap-y-7 lg:grid-cols-5 xl:gap-x-6">
                {item.children?.map((group) => (
                    <li key={group.id} className="min-w-0">
                        <NavigationMenu.Link render={<Link href={group.href ?? '#'} />} className={`flex items-start gap-2.5 rounded-sm text-body-lg font-semibold text-ink hover:text-primary ${focus}`}>
                            <CategoryMark color={group.color} className="mt-1" />
                            {group.label}
                        </NavigationMenu.Link>
                        <ul aria-label={group.label} className="mt-1.5 pl-7">
                            {group.children?.map((category) => (
                                <li key={category.id}>
                                    <NavigationMenu.Link render={<Link href={category.href ?? '#'} />} className={`block rounded-sm py-1 text-body text-text underline-offset-4 hover:text-primary hover:underline ${focus}`}>
                                        {category.label}
                                    </NavigationMenu.Link>
                                </li>
                            ))}
                            <li>
                                <NavigationMenu.Link render={<Link href={group.href ?? '#'} />} className={`block rounded-sm py-1 text-body font-semibold text-primary underline-offset-4 hover:text-primary-hover hover:underline ${focus}`}>
                                    Alles in {group.label}
                                </NavigationMenu.Link>
                            </li>
                        </ul>
                    </li>
                ))}
            </ul>
        </>
    );
}
