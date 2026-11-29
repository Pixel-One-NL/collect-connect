import { Link } from '@inertiajs/react';

import Price from '@/components/UI/Price';
import Tag, { type TagTone } from '@/components/UI/Tag';
import { formatDate } from '@/lib/format';
import { statusLabel } from '@/lib/orderStatus';
import accountRoutes from '@/routes/account';
import type { Order } from '@/types';

/** Tone and label for the most relevant status of an order. */
export function orderStatus(order: Order): { label: string; tone: TagTone } {
    if (['cancelled', 'expired', 'failed', 'refunded'].includes(order.status)) {
        return { label: statusLabel(order.status), tone: 'danger' };
    }

    if (order.payment_status !== 'paid' && order.status !== 'paid') {
        return { label: statusLabel(order.payment_status || order.status), tone: 'warning' };
    }

    if (order.fulfilment_status === 'delivered') {
        return { label: statusLabel('delivered'), tone: 'success' };
    }

    return { label: statusLabel(order.fulfilment_status || 'processing'), tone: 'primary' };
}

export function OrderStatusTag({ order }: { order: Order }) {
    const status = orderStatus(order);

    return <Tag tone={status.tone}>{status.label}</Tag>;
}

/** Orders as a table on desktop and stacked rows on mobile. */
export default function OrdersTable({ orders }: { orders: Order[] }) {
    return (
        <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
            <table className="w-full text-left text-body">
                <thead className="hidden bg-surface-soft text-caption font-semibold text-muted sm:table-header-group">
                    <tr>
                        <th scope="col" className="px-4 py-3">
                            Bestelling
                        </th>
                        <th scope="col" className="px-4 py-3">
                            Datum
                        </th>
                        <th scope="col" className="px-4 py-3">
                            Status
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                            Totaal
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-line">
                    {orders.map((order) => (
                        <tr key={order.id} className="relative grid grid-cols-2 gap-1 px-4 py-3 transition-colors duration-(--duration-fast) hover:bg-surface-soft sm:table-row sm:p-0">
                            <td className="font-semibold text-ink sm:px-4 sm:py-3">
                                <Link href={accountRoutes.orders.show.url(order.id)} className="after:absolute after:inset-0 after:content-[''] hover:text-primary">
                                    {order.number}
                                </Link>
                            </td>
                            <td className="text-right text-muted sm:px-4 sm:py-3 sm:text-left">{formatDate(order.created_at)}</td>
                            <td className="sm:px-4 sm:py-3">
                                <OrderStatusTag order={order} />
                            </td>
                            <td className="text-right font-semibold tabular-nums text-ink sm:px-4 sm:py-3">
                                <Price cents={order.total_cents} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
