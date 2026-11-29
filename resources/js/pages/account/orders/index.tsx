import AccountLayout from '@/components/Account/AccountLayout';
import OrdersTable from '@/components/Account/OrdersTable';
import Button from '@/components/UI/Button';
import EmptyState from '@/components/UI/EmptyState';
import Pagination from '@/components/UI/Pagination';
import catalog from '@/routes/catalog';
import type { Order, Paginated } from '@/types';

export default function OrdersIndex({ orders }: { orders: Paginated<Order> }) {
    return (
        <AccountLayout title="Bestellingen" breadcrumbs={[{ label: 'Bestellingen' }]}>
            {orders.data.length === 0 ? (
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
            ) : (
                <>
                    <OrdersTable orders={orders.data} />
                    <Pagination pagination={orders} label="Paginering bestellingen" />
                </>
            )}
        </AccountLayout>
    );
}
