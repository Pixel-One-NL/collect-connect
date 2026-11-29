import { useForm } from '@inertiajs/react';
import { useState } from 'react';

import { OrderStatusTag } from '@/components/Account/OrdersTable';
import OrderStatusTracker from '@/components/Checkout/OrderStatusTracker';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import support from '@/routes/support';
import type { Order } from '@/types';

type TrackingResult = Pick<Order, 'number' | 'status' | 'payment_status' | 'fulfilment_status' | 'tracking_code' | 'tracking_url'>;

/** Order status lookup by order number and postcode (no login needed). */
export default function OrderTrackingForm() {
    const form = useForm({ number: '', postal_code: '' });
    const [result, setResult] = useState<TrackingResult | null>(null);

    return (
        <div className="flex flex-col gap-4">
            <form
                noValidate
                className="flex flex-col gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    setResult(null);
                    form.post(support.track.url(), {
                        preserveScroll: true,
                        onSuccess: (page) => setResult((page as unknown as { flash?: { tracking?: TrackingResult } }).flash?.tracking ?? null),
                    });
                }}
            >
                <Input label="Bestelnummer" name="number" placeholder="C2C-…" value={form.data.number} onChange={(event) => form.setData('number', event.target.value)} error={form.errors.number} />
                <Input
                    label="Postcode"
                    name="postal_code"
                    autoComplete="postal-code"
                    value={form.data.postal_code}
                    onChange={(event) => form.setData('postal_code', event.target.value)}
                    error={form.errors.postal_code}
                />
                <Button type="submit" loading={form.processing} className="self-start">
                    Bekijk status
                </Button>
            </form>
            {result && (
                <div role="status" className="flex animate-rise-in flex-col gap-4 rounded-lg border border-line bg-surface-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-body font-semibold text-ink">Bestelling {result.number}</p>
                        <OrderStatusTag order={result as Order} />
                    </div>
                    <OrderStatusTracker order={result as Order} />
                    {result.tracking_url && (
                        <a href={result.tracking_url} target="_blank" rel="noreferrer" className="text-body font-semibold text-primary hover:underline">
                            Volg je pakket{result.tracking_code ? ` (${result.tracking_code})` : ''}
                        </a>
                    )}
                </div>
            )}
        </div>
    );
}
