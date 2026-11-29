import { usePage } from '@inertiajs/react';
import { MapPinIcon } from '@phosphor-icons/react/dist/csr/MapPin';

import AccountLayout from '@/components/Account/AccountLayout';
import AddressBlock from '@/components/Account/AddressBlock';
import OrdersTable from '@/components/Account/OrdersTable';
import OrderStatusTracker from '@/components/Checkout/OrderStatusTracker';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import EmptyState from '@/components/UI/EmptyState';
import { LinkArrow } from '@/components/UI/SectionHeading';
import { formatDate } from '@/lib/format';
import accountRoutes from '@/routes/account';
import catalog from '@/routes/catalog';
import type { Address, Order } from '@/types';

type Props = {
    openOrder: { data: Order } | Order | null;
    recentOrders: { data: Order[] } | Order[];
    defaultAddress: Address | null;
};

const unwrap = <T,>(value: { data: T } | T): T => (value && typeof value === 'object' && 'data' in value ? (value as { data: T }).data : (value as T));

export default function AccountOverview({ openOrder, recentOrders, defaultAddress }: Props) {
    const { auth } = usePage().props;
    const open = openOrder ? unwrap(openOrder) : null;
    const orders = unwrap(recentOrders);
    const firstName = auth.user?.name.split(' ')[0] ?? '';

    return (
        <AccountLayout title={`Hoi ${firstName}`} lead="Hier vind je je bestellingen, adressen en voorkeuren.">
            {open && (
                <Card padded className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-h3 text-ink">Bestelling {open.number} is onderweg</h2>
                        <span className="text-caption text-muted">Besteld op {formatDate(open.created_at)}</span>
                    </div>
                    <OrderStatusTracker order={open} />
                    <div className="flex flex-wrap gap-3">
                        <Button as="link" href={accountRoutes.orders.show.url(open.id)} variant="secondary">
                            Bekijk bestelling
                        </Button>
                        {open.tracking_url && (
                            <Button as="a" href={open.tracking_url} variant="quiet" target="_blank" rel="noreferrer">
                                Volg je pakket
                            </Button>
                        )}
                    </div>
                </Card>
            )}

            <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <section aria-labelledby="recent-orders" className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="recent-orders" className="text-h3 text-ink">
                            Recente bestellingen
                        </h2>
                        {orders.length > 0 && <LinkArrow href={accountRoutes.orders.index.url()}>Alle bestellingen</LinkArrow>}
                    </div>
                    {orders.length > 0 ? (
                        <OrdersTable orders={orders} />
                    ) : (
                        <EmptyState
                            mascot="ontdekker"
                            title="Nog geen bestellingen"
                            text="Zodra je iets bestelt, zie je het hier."
                            action={
                                <Button as="link" href={catalog.parts.url()}>
                                    Naar de onderdelen
                                </Button>
                            }
                        />
                    )}
                </section>

                <section aria-labelledby="default-address" className="flex flex-col gap-3">
                    <h2 id="default-address" className="text-h3 text-ink">
                        Standaardadres
                    </h2>
                    <Card padded className="flex flex-col gap-3">
                        {defaultAddress ? (
                            <AddressBlock address={defaultAddress} />
                        ) : (
                            <p className="flex items-center gap-2 text-body text-muted">
                                <MapPinIcon size={18} aria-hidden="true" />
                                Nog geen adres opgeslagen.
                            </p>
                        )}
                        <LinkArrow href={accountRoutes.addresses.index.url()}>{defaultAddress ? 'Adressen beheren' : 'Adres toevoegen'}</LinkArrow>
                    </Card>
                </section>
            </div>
        </AccountLayout>
    );
}
