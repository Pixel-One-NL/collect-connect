import { useForm } from '@inertiajs/react';
import { DownloadSimpleIcon } from '@phosphor-icons/react/dist/csr/DownloadSimple';

import AccountLayout from '@/components/Account/AccountLayout';
import { OrderStatusTag } from '@/components/Account/OrdersTable';
import OrderStatusTracker from '@/components/Checkout/OrderStatusTracker';
import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Price from '@/components/UI/Price';
import { countryName, formatDate } from '@/lib/format';
import accountRoutes from '@/routes/account';
import checkout from '@/routes/checkout';
import type { Order } from '@/types';

export default function OrderShow({ order: orderProp }: { order: { data: Order } | Order }) {
    const order = 'data' in orderProp ? orderProp.data : orderProp;
    const paymentForm = useForm({});
    const items = order.items ?? [];
    const billing = order.billing_address;

    return (
        <AccountLayout
            title={`Bestelling ${order.number}`}
            lead={`Besteld op ${formatDate(order.created_at)}`}
            breadcrumbs={[{ label: 'Bestellingen', href: accountRoutes.orders.index.url() }, { label: order.number }]}
            actions={
                <div className="flex flex-wrap gap-2">
                    {order.invoice_available && order.invoice_url && (
                        <Button as="a" href={order.invoice_url} variant="secondary" size="sm">
                            <DownloadSimpleIcon size={16} aria-hidden="true" />
                            Factuur
                        </Button>
                    )}
                    {order.summary_url && (
                        <Button as="a" href={order.summary_url} variant="quiet" size="sm">
                            <DownloadSimpleIcon size={16} aria-hidden="true" />
                            Besteloverzicht
                        </Button>
                    )}
                </div>
            }
        >
            {order.can_pay && (
                <Alert
                    tone="warning"
                    title="Betaling nog niet afgerond"
                    action={
                        <Button size="sm" loading={paymentForm.processing} onClick={() => paymentForm.post(checkout.confirmation.pay.url(order.id))}>
                            Betaling afronden
                        </Button>
                    }
                >
                    Rond je betaling af zolang de voorraad voor je gereserveerd is.
                </Alert>
            )}

            <Card padded className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-h3 text-ink">Status</h2>
                    <OrderStatusTag order={order} />
                </div>
                <OrderStatusTracker order={order} />
                {order.tracking_code && (
                    <p className="text-body text-text">
                        {order.tracking_carrier ? `${order.tracking_carrier} · ` : ''}Track &amp; trace:{' '}
                        {order.tracking_url ? (
                            <a className="font-semibold text-primary underline" href={order.tracking_url} target="_blank" rel="noreferrer">
                                {order.tracking_code}
                            </a>
                        ) : (
                            order.tracking_code
                        )}
                    </p>
                )}
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
                <Card padded className="flex flex-col gap-2">
                    <h2 className="text-h4 text-ink">Bezorgadres</h2>
                    <address className="text-body not-italic text-text">
                        <span className="font-semibold text-ink">{order.name}</span>
                        {order.shipping_company && <span className="block">{order.shipping_company}</span>}
                        <span className="block">{order.shipping_line1}</span>
                        {order.shipping_line2 && <span className="block">{order.shipping_line2}</span>}
                        <span className="block">
                            {order.shipping_postal_code} {order.shipping_city}
                        </span>
                        <span className="block">{countryName(order.shipping_country_code)}</span>
                    </address>
                    {order.shipping_method_name && <p className="text-caption text-muted">{order.shipping_method_name}</p>}
                </Card>
                <Card padded className="flex flex-col gap-2">
                    <h2 className="text-h4 text-ink">Factuuradres</h2>
                    {billing ? (
                        <address className="text-body not-italic text-text">
                            <span className="font-semibold text-ink">{billing.name}</span>
                            {billing.company && <span className="block">{billing.company}</span>}
                            {billing.vat_number && <span className="block">Btw: {billing.vat_number}</span>}
                            <span className="block">{[billing.line1, billing.house_number, billing.house_addition].filter(Boolean).join(' ')}</span>
                            <span className="block">
                                {billing.postal_code} {billing.city}
                            </span>
                            <span className="block">{countryName(billing.country_code)}</span>
                        </address>
                    ) : (
                        <p className="text-body text-text">Gelijk aan het bezorgadres.</p>
                    )}
                </Card>
            </div>

            {order.customer_note && (
                <Card padded>
                    <h2 className="text-h4 text-ink">Opmerking</h2>
                    <p className="mt-1 text-body whitespace-pre-line text-text">{order.customer_note}</p>
                </Card>
            )}

            <Card padded className="flex flex-col gap-3">
                <h2 className="text-h4 text-ink">Artikelen</h2>
                <ul className="divide-y divide-line">
                    {items.map((item) => (
                        <li key={item.id} className="flex justify-between gap-4 py-2.5">
                            <div className="min-w-0">
                                {item.lego_number && <p className="text-caption text-muted">#{item.lego_number}</p>}
                                <p className="text-body font-semibold text-ink">{item.title}</p>
                                <p className="text-caption text-muted">
                                    {item.color_name ? `${item.color_name} · ` : ''}
                                    {item.quantity} × <Price cents={item.unit_price_cents} size="sm" className="text-muted" />
                                </p>
                            </div>
                            <Price cents={item.unit_price_cents * item.quantity} className="shrink-0 font-semibold" />
                        </li>
                    ))}
                </ul>
                <dl className="flex flex-col gap-1 border-t border-line pt-3 text-body">
                    {order.payment_method_label && (
                        <div className="flex justify-between">
                            <dt className="text-text">Betaalmethode</dt>
                            <dd>{order.payment_method_label}</dd>
                        </div>
                    )}
                    <div className="flex justify-between">
                        <dt className="text-text">Subtotaal</dt>
                        <dd>
                            <Price cents={order.subtotal_cents} />
                        </dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-text">Verzending</dt>
                        <dd>{order.shipping_cents === 0 ? <span className="font-semibold text-success">Gratis</span> : <Price cents={order.shipping_cents} />}</dd>
                    </div>
                    <div className="flex justify-between text-body-lg font-bold">
                        <dt className="text-ink">Totaal</dt>
                        <dd>
                            <Price cents={order.total_cents} size="lg" />
                        </dd>
                    </div>
                    {order.refunded_cents > 0 && (
                        <div className="flex justify-between">
                            <dt className="text-text">Terugbetaald</dt>
                            <dd>
                                <Price cents={order.refunded_cents} />
                            </dd>
                        </div>
                    )}
                </dl>
            </Card>
        </AccountLayout>
    );
}
