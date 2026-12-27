import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { ClockIcon } from '@phosphor-icons/react/dist/csr/Clock';
import { UserIcon } from '@phosphor-icons/react/dist/csr/User';

import OrderStatusTracker from '@/components/Checkout/OrderStatusTracker';
import Container from '@/components/Container';
import CheckoutLayout from '@/components/Layout/CheckoutLayout';
import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import IconTile from '@/components/UI/IconTile';
import Mascot from '@/components/UI/Mascot';
import Tag from '@/components/UI/Tag';
import { formatCents } from '@/lib/format';
import { statusLabel } from '@/lib/orderStatus';
import { contact, home } from '@/routes';
import account from '@/routes/account';
import checkout from '@/routes/checkout';
import type { Order } from '@/types';

type Props = { order: { data: Order } | Order; canCreateAccount: boolean };

export default function CheckoutConfirmation({ order: orderProp, canCreateAccount }: Props) {
    const order = 'data' in orderProp ? orderProp.data : orderProp;
    const { auth, shop, errors } = usePage().props as unknown as { auth: { user: unknown }; shop: { contact: { email: string | null; phone: string | null } }; errors: Record<string, string> };
    const accountForm = useForm({});
    const paymentForm = useForm({});
    const cancelled = order.status === 'cancelled';
    const paid = !cancelled && order.paid_at !== null;
    const refunded = order.refunded_cents > 0;
    const payment = order.payment_status;
    const items = order.items ?? [];
    const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
    const firstName = order.name.split(' ')[0];

    return (
        <>
            <Head title={`Bestelling ${order.number}`} />
            <Container className="max-w-5xl pb-16 pt-8">
                <section className="flex items-center gap-6 rounded-xl bg-tint p-6 sm:p-8">
                    <div className="flex-1">
                        <p className={`flex items-center gap-2 text-body font-semibold ${paid ? 'text-success' : cancelled ? 'text-danger' : 'text-warning'}`}>
                            {paid ? <CheckCircleIcon size={20} weight="fill" /> : <ClockIcon size={20} weight="fill" />}
                            {paid ? 'Bestelling geplaatst en betaald' : cancelled ? 'Bestelling geannuleerd' : 'Wacht op betaling'}
                        </p>
                        <h1 className="mt-2 text-h1 text-ink max-sm:text-h2">{paid ? `Bedankt, ${firstName}! We gaan je steentjes pakken.` : cancelled ? 'Deze bestelling gaat niet door' : 'Je betaling is nog niet afgerond'}</h1>
                        <p className="mt-2 text-body-lg text-text">
                            Je ordernummer is <strong className="text-ink">{order.number}</strong>.{' '}
                            {paid ? (
                                <>
                                    Je ontvangt een bevestiging op <strong className="text-ink">{order.email}</strong>.
                                </>
                            ) : cancelled ? (
                                refunded ? (
                                    `Je hebt ${formatCents(order.refunded_cents)} teruggekregen op je rekening of dit bedrag is onderweg.`
                                ) : (
                                    'Je kunt een nieuwe bestelling plaatsen. Heb je toch betaald, dan krijg je het volledige bedrag terug.'
                                )
                            ) : order.can_pay ? (
                                'Rond je betaling af zolang de voorraad voor je gereserveerd is. Daarna sturen we je een bevestiging.'
                            ) : (
                                'Zodra je betaling binnen is, sturen we je een bevestiging.'
                            )}
                        </p>
                        {errors.payment && (
                            <Alert tone="danger" role="alert" className="mt-4">
                                {errors.payment}
                            </Alert>
                        )}
                        <div className="mt-4 flex flex-wrap gap-2">
                            {order.can_pay && (
                                <Button size="lg" loading={paymentForm.processing} onClick={() => paymentForm.post(checkout.confirmation.pay.url(order.id))}>
                                    Betaling afronden
                                </Button>
                            )}
                            {auth.user ? (
                                <Button as="link" href={account.orders.show(order.id).url} size="lg" variant={order.can_pay ? 'secondary' : 'primary'}>
                                    {paid ? 'Volg je bestelling' : 'Bekijk je bestelling'}
                                </Button>
                            ) : null}
                            <Button as="link" href={home().url} size="lg" variant="secondary">
                                Verder winkelen
                            </Button>
                        </div>
                    </div>
                    <Mascot name="raket" width={176} height={176} priority className="hidden w-36 shrink-0 sm:block" />
                </section>

                <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="flex flex-col gap-6">
                        {!cancelled && (
                            <Card padded>
                                <h2 className="mb-5 text-h3 text-ink">Status</h2>
                                <OrderStatusTracker order={order} />
                            </Card>
                        )}

                        {canCreateAccount && (
                            <Card padded className="flex gap-4">
                                <IconTile>
                                    <UserIcon size={20} />
                                </IconTile>
                                <div className="flex-1">
                                    <h2 className="text-h4 text-ink">Account aanmaken met één klik</h2>
                                    <p className="mt-1 text-body text-text">Je gegevens staan al klaar. Met een account zie je je bestellingen terug en bestel je de volgende keer sneller.</p>
                                    {errors.email && (
                                        <Alert tone="warning" className="mt-3">
                                            {errors.email}
                                        </Alert>
                                    )}
                                    <div className="mt-3 flex flex-wrap items-center gap-3">
                                        <Button loading={accountForm.processing} onClick={() => accountForm.post(checkout.confirmation.account.url(order.id), { preserveScroll: true })}>
                                            Account aanmaken
                                        </Button>
                                        <span className="text-caption text-muted">We mailen je een link om een wachtwoord te kiezen.</span>
                                    </div>
                                </div>
                            </Card>
                        )}

                        <Card padded>
                            <div className="mb-4 flex items-baseline justify-between">
                                <h2 className="text-h3 text-ink">Je bestelling</h2>
                                <span className="text-caption text-muted">
                                    {items.length} onderdelen · {pieces} stuks
                                </span>
                            </div>
                            <ul className="divide-y divide-line">
                                {items.map((item) => (
                                    <li key={item.id} className="flex justify-between gap-4 py-2 text-body">
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium text-ink">{item.title}</span>
                                            <span className="text-caption text-muted">
                                                {[item.color_name, item.lego_number].filter(Boolean).join(' · ')} · {item.quantity} × {formatCents(item.unit_price_cents)}
                                            </span>
                                        </span>
                                        <span className="tabular-nums text-ink">{formatCents(item.unit_price_cents * item.quantity)}</span>
                                    </li>
                                ))}
                            </ul>
                            <dl className="mt-3 flex flex-col gap-1.5 border-t border-line pt-3 text-body">
                                <div className="flex justify-between">
                                    <dt className="text-text">Subtotaal</dt>
                                    <dd className="tabular-nums">{formatCents(order.subtotal_cents)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-text">Verzending · {order.shipping_method_name}</dt>
                                    <dd className="tabular-nums">{order.shipping_cents === 0 ? 'Gratis' : formatCents(order.shipping_cents)}</dd>
                                </div>
                                <div className="flex justify-between text-h4">
                                    <dt>Totaal incl. btw</dt>
                                    <dd className="tabular-nums">{formatCents(order.total_cents)}</dd>
                                </div>
                                {refunded && (
                                    <div className="flex justify-between">
                                        <dt className="text-text">Terugbetaald</dt>
                                        <dd className="tabular-nums">{formatCents(order.refunded_cents)}</dd>
                                    </div>
                                )}
                            </dl>
                        </Card>
                    </div>

                    <aside className="flex flex-col gap-4">
                        <Card padded>
                            <h2 className="mb-2 text-h4 text-ink">Bezorgadres</h2>
                            <address className="text-body not-italic text-text">
                                {order.name}
                                {order.shipping_company && <><br />{order.shipping_company}</>}
                                <br />
                                {order.shipping_line1}
                                <br />
                                {order.shipping_postal_code} {order.shipping_city}
                            </address>
                        </Card>
                        <Card padded>
                            <h2 className="mb-2 text-h4 text-ink">Betaling</h2>
                            <p className="flex items-center justify-between text-body text-text">
                                {order.payment_method_label}
                                <Tag tone={payment === 'paid' ? 'success' : cancelled || payment === 'failed' || payment === 'expired' ? 'danger' : 'warning'}>
                                    {payment === 'paid' && refunded ? 'Deels terugbetaald' : statusLabel(payment)}
                                </Tag>
                            </p>
                            {order.customer_note && <p className="mt-3 text-caption text-muted">Opmerking: {order.customer_note}</p>}
                        </Card>
                        {!cancelled && <Card padded>
                            <h2 className="mb-2 text-h4 text-ink">Iets aanpassen?</h2>
                            <p className="text-body text-text">Tot het inpakken kunnen we je adres of aantallen nog wijzigen. Neem contact op met je ordernummer erbij.</p>
                            {shop.contact.email && <p className="mt-2 text-body">{shop.contact.email}</p>}
                            {shop.contact.phone && <p className="text-body">{shop.contact.phone}</p>}
                            <Link href={contact().url} className="mt-2 inline-block text-body font-semibold text-primary hover:underline">
                                Naar de klantenservice
                            </Link>
                        </Card>}
                    </aside>
                </div>
            </Container>
        </>
    );
}

CheckoutConfirmation.layout = (page: React.ReactNode) => <CheckoutLayout>{page}</CheckoutLayout>;
