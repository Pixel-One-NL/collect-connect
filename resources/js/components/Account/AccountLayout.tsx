import { Head, Link, usePage } from '@inertiajs/react';
import { HouseIcon } from '@phosphor-icons/react/dist/csr/House';
import { MapPinIcon } from '@phosphor-icons/react/dist/csr/MapPin';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { SignOutIcon } from '@phosphor-icons/react/dist/csr/SignOut';
import { UserCircleIcon } from '@phosphor-icons/react/dist/csr/UserCircle';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import { cn } from '@/lib/cn';
import { account, home, logout } from '@/routes';
import accountRoutes from '@/routes/account';

type NavItem = { href: string; label: string; icon: ReactNode; count?: number; exact?: boolean };

/** Side navigation for the account pages, with order and address counts. */
export function AccountNav() {
    const page = usePage();
    const { accountCounts } = page.props;
    const path = page.url.split('?')[0];

    const items: NavItem[] = [
        { href: account.url(), label: 'Overzicht', icon: <HouseIcon size={18} aria-hidden="true" />, exact: true },
        { href: accountRoutes.orders.index.url(), label: 'Bestellingen', icon: <PackageIcon size={18} aria-hidden="true" />, count: accountCounts?.orders },
        { href: accountRoutes.addresses.index.url(), label: 'Adressen', icon: <MapPinIcon size={18} aria-hidden="true" />, count: accountCounts?.addresses },
        { href: accountRoutes.profile.edit.url(), label: 'Gegevens en voorkeuren', icon: <UserCircleIcon size={18} aria-hidden="true" /> },
    ];

    return (
        <nav aria-label="Mijn account">
            <ul className="flex gap-1 overflow-x-auto lg:flex-col">
                {items.map((item) => {
                    const active = item.exact ? path === item.href : path.startsWith(item.href);

                    return (
                        <li key={item.href} className="shrink-0">
                            <Link
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex min-h-11 items-center gap-2.5 rounded-md px-3 text-body font-semibold transition-colors duration-(--duration-fast)',
                                    active ? 'bg-tint text-primary' : 'text-text hover:bg-surface-soft hover:text-ink',
                                )}
                            >
                                {item.icon}
                                <span className="whitespace-nowrap">{item.label}</span>
                                {item.count !== undefined && <span className="ml-auto rounded-full bg-surface-soft px-2 text-caption tabular-nums text-muted">{item.count}</span>}
                            </Link>
                        </li>
                    );
                })}
                <li className="shrink-0 lg:mt-2 lg:border-t lg:border-line lg:pt-2">
                    <Link
                        href={logout.url()}
                        method="post"
                        as="button"
                        className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-body font-semibold text-text transition-colors duration-(--duration-fast) hover:bg-surface-soft hover:text-ink"
                    >
                        <SignOutIcon size={18} aria-hidden="true" />
                        Uitloggen
                    </Link>
                </li>
            </ul>
        </nav>
    );
}

/** Account shell: breadcrumbs, title, side nav and content. */
export default function AccountLayout({
    title,
    lead,
    actions,
    breadcrumbs = [],
    children,
}: {
    title: string;
    lead?: ReactNode;
    actions?: ReactNode;
    breadcrumbs?: { label: string; href?: string }[];
    children: ReactNode;
}) {
    return (
        <>
            <Head title={title} />
            <Container className="py-8 lg:py-10">
                <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: 'Mijn account', href: account.url() }, ...breadcrumbs]} className="mb-4" />
                <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
                    <aside className="lg:sticky lg:top-28 lg:self-start">
                        <AccountNav />
                    </aside>
                    <div className="flex min-w-0 flex-col gap-6">
                        <header className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h1 className="text-h1 text-ink">{title}</h1>
                                {lead && <p className="mt-1 text-body-lg text-text">{lead}</p>}
                            </div>
                            {actions}
                        </header>
                        {children}
                    </div>
                </div>
            </Container>
        </>
    );
}
