import { Link, router, usePage } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { ChatCircleIcon } from '@phosphor-icons/react/dist/csr/ChatCircle';
import { LegoIcon } from '@phosphor-icons/react/dist/csr/Lego';
import { LegoSmileyIcon } from '@phosphor-icons/react/dist/csr/LegoSmiley';
import { ListIcon } from '@phosphor-icons/react/dist/csr/List';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { MapPinLineIcon } from '@phosphor-icons/react/dist/csr/MapPinLine';
import { NewspaperIcon } from '@phosphor-icons/react/dist/csr/Newspaper';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { PaletteIcon } from '@phosphor-icons/react/dist/csr/Palette';
import { QuestionIcon } from '@phosphor-icons/react/dist/csr/Question';
import { TrayArrowDownIcon } from '@phosphor-icons/react/dist/csr/TrayArrowDown';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';
import { UserIcon } from '@phosphor-icons/react/dist/csr/User';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

import CartButton from '@/components/Layout/CartButton';
import Logo from '@/components/Layout/Logo';
import Accordion from '@/components/UI/Accordion';
import Button, { buttonClasses } from '@/components/UI/Button';
import CategoryMark from '@/components/UI/CategoryMark';
import Chip from '@/components/UI/Chip';
import Drawer, { DrawerClose, DrawerTitle } from '@/components/UI/Drawer';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { account, contact, login } from '@/routes';
import catalog from '@/routes/catalog';
import pages from '@/routes/pages';
import support from '@/routes/support';
import type { NavigationItem } from '@/types';

const focus = 'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';
const rowClasses = `flex w-full cursor-pointer items-center gap-4 px-4 text-left text-ink transition-colors duration-(--duration-fast) hover:bg-surface-soft active:bg-tint aria-[current=page]:text-primary ${focus}`;
const headingClasses = 'px-4 pb-1 text-body font-semibold text-muted';
const panelClasses = 'absolute inset-0 overflow-y-auto overscroll-contain bg-surface transition-transform duration-(--duration-slow)';

/** Icons by the id of the menu item in config/navigation.php. */
const icons: Record<string, ReactNode> = {
    parts: <LegoIcon size={26} />,
    minifigs: <LegoSmileyIcon size={26} />,
    sets: <PackageIcon size={26} />,
    colors: <PaletteIcon size={26} />,
    new: <TrayArrowDownIcon size={26} />,
    blog: <NewspaperIcon size={26} />,
};

function RowIcon({ children }: { children: ReactNode }) {
    return (
        <span aria-hidden="true" className="flex w-6.5 shrink-0 justify-center text-primary">
            {children}
        </span>
    );
}

/** Whether a menu link points to the page that is open. */
function isCurrent(href: string | null | undefined, url: string): boolean {
    if (!href) {
        return false;
    }
    const [path, query] = href.split('?');
    const [currentPath, currentQuery] = url.split('#')[0].split('?');
    if (path !== currentPath) {
        return false;
    }
    const params = new URLSearchParams(currentQuery);

    return query ? [...new URLSearchParams(query)].every(([key, value]) => params.get(key) === value) : true;
}

/** Second level: the parts groups, one open at a time, each with its categories. */
function GroupList({ item, url }: { item: NavigationItem; url: string }) {
    const groups = item.children ?? [];
    const current = groups.find((group) => isCurrent(group.href, url) || group.children?.some((category) => isCurrent(category.href, url)));

    return (
        <Accordion
            look="plain"
            multiple={false}
            defaultValue={current ? [current.id] : []}
            className="px-4 pb-6"
            items={groups.map((group) => ({
                value: group.id,
                title: (
                    <span className="flex min-h-8 items-center gap-4 text-body-lg">
                        <CategoryMark color={group.color} size="h-4 w-5" />
                        {group.label}
                    </span>
                ),
                content: (
                    <ul className="pl-9">
                        {[...(group.children ?? []), { id: `${group.id}-all`, label: `Alles in ${group.label}`, href: group.href }].map((category) => {
                            const all = category.href === group.href;
                            return (
                                <li key={category.id}>
                                    <Link
                                        href={category.href ?? '#'}
                                        aria-current={isCurrent(category.href, url) ? 'page' : undefined}
                                        className={cn('flex min-h-11 items-center text-body-lg hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary', all ? 'font-semibold text-primary' : 'text-text', focus)}
                                    >
                                        {category.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                ),
            }))}
        />
    );
}

/**
 * Full-screen menu for phones. The first level holds search, the shop's sections and
 * service links; a section with its own menu slides in as a second level.
 */
export default function MobileMenu() {
    const { navigation, auth, shop } = usePage().props;
    const { url } = usePage();
    const [open, setOpen] = useState(false);
    const [sectionId, setSectionId] = useState<string | null>(null);
    const [inSection, setInSection] = useState(false);
    const handingOver = useRef(false);
    const backRef = useRef<HTMLButtonElement>(null);
    const sectionRow = useRef<HTMLButtonElement | null>(null);
    const sectionPanel = useRef<HTMLDivElement>(null);

    useEffect(() => router.on('start', () => setOpen(false)), []);

    // Search and cart are dialogs of their own that take over the focus from this one.
    const leaveFor = (event: 'search:open' | 'cart:open') => {
        handingOver.current = true;
        setOpen(false);
        window.dispatchEvent(new CustomEvent(event));
    };

    const onClosed = (isOpen: boolean) => {
        if (isOpen) {
            handingOver.current = false;
            return;
        }
        setInSection(false);
        setSectionId(null);
    };

    const enter = (item: NavigationItem, row: HTMLButtonElement) => {
        sectionRow.current = row;
        setSectionId(item.id);
        setInSection(true);
        sectionPanel.current?.scrollTo(0, 0);
    };

    const back = () => {
        setInSection(false);
        requestAnimationFrame(() => sectionRow.current?.focus({ preventScroll: true }));
    };

    useEffect(() => {
        if (inSection) {
            backRef.current?.focus({ preventScroll: true });
        }
    }, [inSection]);

    // Also closes for a link to the page that is already open.
    const closeOnLink = (event: MouseEvent) => {
        if ((event.target as HTMLElement).closest('a')) {
            setOpen(false);
        }
    };

    const section = navigation.find((item) => item.id === sectionId);
    const sections = navigation.filter((item) => item.id !== 'blog');
    const blog = navigation.find((item) => item.id === 'blog');

    const service: { label: string; href: string; icon: ReactNode }[] = [
        { label: auth.user ? 'Mijn account' : 'Inloggen', href: auth.user ? account().url : login().url, icon: <UserIcon size={22} /> },
        { label: 'Bestelling volgen', href: `${support.index().url}#bestelling-volgen`, icon: <MapPinLineIcon size={22} /> },
        { label: 'Verzending', href: pages.show('verzending').url, icon: <TruckIcon size={22} /> },
        { label: 'Retourneren', href: pages.show('retourneren').url, icon: <ArrowUUpLeftIcon size={22} /> },
        { label: 'Veelgestelde vragen', href: support.index().url, icon: <QuestionIcon size={22} /> },
        { label: 'Contact', href: contact().url, icon: <ChatCircleIcon size={22} /> },
        ...(blog?.href ? [{ label: blog.label, href: blog.href, icon: <NewspaperIcon size={22} /> }] : []),
    ];

    return (
        <Drawer
            open={open}
            onOpenChange={setOpen}
            onOpenChangeComplete={onClosed}
            finalFocus={() => !handingOver.current}
            side="left"
            title="Menu"
            trigger={
                <Button variant="quiet" size="lg" iconOnly aria-label="Menu" className="md:hidden">
                    <ListIcon size={22} />
                </Button>
            }
            className="w-full! md:hidden"
            bodyClassName="relative overflow-hidden!"
            header={
                <div className="flex items-center gap-2 border-b border-line px-4 py-1.5" onClick={closeOnLink}>
                    <DrawerTitle className="sr-only">Menu</DrawerTitle>
                    <DrawerClose render={<Button variant="quiet" size="lg" iconOnly aria-label="Menu sluiten" />}>
                        <XIcon size={22} />
                    </DrawerClose>
                    <Logo className="mr-auto" />
                    <Link href={auth.user ? account() : login()} aria-label={auth.user ? 'Mijn account' : 'Inloggen'} className={cn(buttonClasses({ variant: 'quiet', size: 'lg' }), 'px-2.5')}>
                        <UserIcon size={22} aria-hidden="true" />
                    </Link>
                    <CartButton onOpen={() => leaveFor('cart:open')} />
                </div>
            }
        >
            <div inert={inSection} onClick={closeOnLink} className={cn(panelClasses, inSection && '-translate-x-1/4')}>
                <div className="px-4 pb-3 pt-4">
                    <button
                        type="button"
                        onClick={() => leaveFor('search:open')}
                        className={cn('flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-md border border-line-strong bg-surface px-3 text-left text-body-lg text-muted hover:border-ink', focus)}
                    >
                        <MagnifyingGlassIcon size={20} aria-hidden="true" />
                        <span className="truncate">Zoek op nummer, naam, kleur of set</span>
                    </button>
                </div>

                <nav aria-label="Hoofdmenu">
                    <ul className="divide-y divide-line-soft">
                        {sections.map((item) => {
                            const content = (
                                <>
                                    <RowIcon>{icons[item.id]}</RowIcon>
                                    <span className="min-w-0 flex-1">{item.label}</span>
                                </>
                            );
                            const classes = cn(rowClasses, 'min-h-14 text-body-lg font-semibold');

                            return (
                                <li key={item.id}>
                                    {item.children?.length ? (
                                        <button type="button" onClick={(event) => enter(item, event.currentTarget)} className={classes}>
                                            {content}
                                            <CaretRightIcon size={18} className="shrink-0 text-muted" aria-hidden="true" />
                                        </button>
                                    ) : (
                                        <Link href={item.href ?? '#'} aria-current={isCurrent(item.href, url) ? 'page' : undefined} className={classes}>
                                            {content}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {shop.popularSearches.length > 0 && (
                    <section aria-labelledby="menu-popular" className="pb-6 pt-5">
                        <h2 id="menu-popular" className={headingClasses}>
                            Vaak gezocht
                        </h2>
                        <ul className="flex flex-wrap gap-2 px-4 pt-1.5">
                            {shop.popularSearches.map((term) => (
                                <li key={term}>
                                    <Chip href={catalog.search.url({ query: { q: term } })} className="h-10! font-normal!">
                                        {term}
                                    </Chip>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <nav aria-labelledby="menu-service" className="bg-surface-soft pb-8 pt-5">
                    <h2 id="menu-service" className={headingClasses}>
                        Hulp en service
                    </h2>
                    <ul>
                        {service.map((link) => (
                            <li key={link.label}>
                                <Link href={link.href} className={cn(rowClasses, 'min-h-11 text-body-lg')}>
                                    <RowIcon>{link.icon}</RowIcon>
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            <div ref={sectionPanel} inert={!inSection} onClick={closeOnLink} className={cn(panelClasses, !inSection && 'translate-x-full')}>
                {section && (
                    <nav aria-label={section.label}>
                        <div className="sticky top-0 z-10 grid h-13 grid-cols-[1fr_auto_1fr] items-center border-b border-line bg-surface">
                            <button
                                ref={backRef}
                                type="button"
                                onClick={back}
                                className={cn('flex h-full cursor-pointer items-center gap-1.5 justify-self-start px-4 text-body-lg font-semibold text-primary hover:text-primary-hover', focus)}
                            >
                                <CaretLeftIcon size={18} weight="bold" aria-hidden="true" />
                                Menu
                            </button>
                            <h2 className="text-body-lg font-semibold text-ink">{section.label}</h2>
                        </div>
                        {section.href && (
                            <Link href={section.href} className={cn(rowClasses, 'min-h-14 justify-between border-b border-line text-body-lg font-semibold text-primary!')}>
                                Alle {section.count ? `${formatNumber(section.count)} ` : ''}
                                {section.label.toLowerCase()}
                                <ArrowRightIcon size={18} aria-hidden="true" />
                            </Link>
                        )}
                        {section.children?.some((child) => child.children) ? (
                            <GroupList item={section} url={url} />
                        ) : (
                            <ul className="pb-6">
                                {section.children?.map((child) => (
                                    <li key={child.id}>
                                        <Link href={child.href ?? '#'} className={cn(rowClasses, 'min-h-11 text-body-lg')}>
                                            {child.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </nav>
                )}
            </div>
        </Drawer>
    );
}
