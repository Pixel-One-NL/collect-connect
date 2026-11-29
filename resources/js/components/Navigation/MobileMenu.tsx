import { Link, router, usePage } from '@inertiajs/react';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';
import { ListIcon } from '@phosphor-icons/react/dist/csr/List';
import { useEffect, useState } from 'react';

import Accordion from '@/components/UI/Accordion';
import Button from '@/components/UI/Button';
import Drawer from '@/components/UI/Drawer';
import { account, contact, login } from '@/routes';

const linkClasses =
    'flex h-12 items-center justify-between rounded-md px-3 text-body-lg font-semibold text-ink transition-colors duration-(--duration-fast) hover:bg-surface-soft';

/** Left drawer with the main navigation for small screens. */
export default function MobileMenu() {
    const { navigation, auth } = usePage().props;
    const [open, setOpen] = useState(false);

    useEffect(() => router.on('start', () => setOpen(false)), []);

    return (
        <Drawer
            open={open}
            onOpenChange={setOpen}
            side="left"
            title="Menu"
            trigger={
                <Button variant="quiet" size="lg" iconOnly aria-label="Menu" className="md:hidden">
                    <ListIcon size={22} />
                </Button>
            }
            bodyClassName="p-3"
        >
            <nav aria-label="Hoofdmenu" className="flex flex-col gap-1">
                {navigation.map((item) =>
                    item.children?.length ? (
                        <Accordion
                            key={item.id}
                            look="plain"
                            className="px-3"
                            items={[
                                {
                                    value: item.id,
                                    title: <span className="text-body-lg">{item.label}</span>,
                                    content: (
                                        <ul className="flex flex-col">
                                            {item.href && (
                                                <li>
                                                    <Link href={item.href} className="block py-2 font-semibold text-primary">
                                                        Alle {item.label.toLowerCase()}
                                                    </Link>
                                                </li>
                                            )}
                                            {item.children.map((child) => (
                                                <li key={child.id}>
                                                    <Link href={child.href ?? '#'} className="block py-2 text-text hover:text-primary">
                                                        {child.label}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    ),
                                },
                            ]}
                        />
                    ) : (
                        <Link key={item.id} href={item.href ?? '#'} className={linkClasses}>
                            {item.label}
                            <CaretRightIcon size={16} className="text-muted" aria-hidden="true" />
                        </Link>
                    ),
                )}
            </nav>
            <nav aria-label="Service" className="mt-4 flex flex-col gap-1 border-t border-line pt-4">
                <Link href={auth.user ? account() : login()} className={linkClasses}>
                    {auth.user ? 'Mijn account' : 'Inloggen'}
                </Link>
                <Link href={contact()} className={linkClasses}>
                    Contact
                </Link>
            </nav>
        </Drawer>
    );
}
