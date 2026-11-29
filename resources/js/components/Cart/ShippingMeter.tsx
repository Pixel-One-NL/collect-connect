import { usePage } from '@inertiajs/react';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';

import Progress from '@/components/UI/Progress';
import { formatCents } from '@/lib/format';

/** "Nog € 8,96 tot gratis verzending" with a progress bar. Hidden when there is no threshold. */
export default function ShippingMeter({ subtotalEuros }: { subtotalEuros: number }) {
    const { shop } = usePage().props;
    const threshold = shop.freeShippingFrom;

    if (!threshold) {
        return null;
    }

    const subtotal = Math.round(subtotalEuros * 100);
    const remaining = Math.max(threshold - subtotal, 0);

    return (
        <div className="flex items-start gap-3 rounded-lg bg-tint p-3">
            <TruckIcon size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <Progress
                value={subtotal}
                max={threshold}
                tone={remaining === 0 ? 'success' : 'primary'}
                className="flex-1"
                label={
                    remaining === 0 ? (
                        <strong className="text-success">Je bestelling wordt gratis verzonden</strong>
                    ) : (
                        <>
                            Nog <strong className="text-ink">{formatCents(remaining)}</strong> tot gratis verzending
                        </>
                    )
                }
            />
        </div>
    );
}
