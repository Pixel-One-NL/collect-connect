import type { Order } from '@/types';

const labels: Record<string, string> = {
    pending_payment: 'Wacht op betaling',
    pending: 'In afwachting',
    paid: 'Betaald',
    cancelled: 'Geannuleerd',
    expired: 'Verlopen',
    failed: 'Mislukt',
    processing: 'In behandeling',
    shipped: 'Verzonden',
    delivered: 'Bezorgd',
    unfulfilled: 'Nog niet verzonden',
    awaiting_shipment: 'Wacht op verzending',
    ready: 'Klaar voor verzending',
    refunded: 'Terugbetaald',
};

export const statusLabel = (status: string | null | undefined): string => labels[status ?? ''] ?? 'In behandeling';

export type TrackStep = { key: string; label: string; done: boolean; current: boolean };

/** Besteld → Ingepakt → Verzonden → Bezorgd, derived from payment and fulfilment status. */
export function trackSteps(order: Pick<Order, 'status' | 'payment_status' | 'fulfilment_status' | 'tracking_code'>): TrackStep[] {
    const paid = order.payment_status === 'paid' || order.status === 'paid';
    const packed = paid && ['ready', 'awaiting_shipment', 'shipped', 'delivered'].includes(order.fulfilment_status);
    const shipped = ['shipped', 'delivered'].includes(order.fulfilment_status) || Boolean(order.tracking_code);
    const delivered = order.fulfilment_status === 'delivered';
    const reached = [paid, packed, shipped, delivered];
    const current = reached.lastIndexOf(true) + 1;

    return ['Besteld', 'Ingepakt', 'Verzonden', 'Bezorgd'].map((label, index) => ({
        key: label,
        label,
        done: reached[index],
        current: index === current,
    }));
}
