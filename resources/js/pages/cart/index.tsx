import { Head, Link } from '@inertiajs/react';
import { LockSimpleIcon } from '@phosphor-icons/react/dist/csr/LockSimple';

import CartLines from '@/components/Cart/CartLines';
import ShippingMeter from '@/components/Cart/ShippingMeter';
import { CHECKOUT_STEPS } from '@/components/Cart/steps';
import { CartActions, CartFilterBar, useCartUi } from '@/components/Cart';
import Container from '@/components/Container';
import { PaymentBadges } from '@/components/Layout/Footer';
import ProductCard from '@/components/Shop/Products/ProductCard';
import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import EmptyState from '@/components/UI/EmptyState';
import SectionHeading from '@/components/UI/SectionHeading';
import StepNav from '@/components/UI/StepNav';
import { formatEuros } from '@/lib/format';
import { home } from '@/routes';
import catalog from '@/routes/catalog';
import checkout from '@/routes/checkout';
import type { Product } from '@/types';

type Props = {
    messages: string[];
    cross_sell?: { data: Product[] };
};

export default function CartPage({ messages, cross_sell }: Props) {
    const ui = useCartUi();
    const empty = ui.items.length === 0;

    return (
        <>
            <Head title="Mandje" />
            <Container className="pb-16 pt-6">
                <StepNav steps={CHECKOUT_STEPS} current={0} className="mb-6" />

                <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-h1 text-ink max-sm:text-h2">Je mandje</h1>
                        {!empty && (
                            <p className="mt-1 text-body text-text">
                                {ui.items.length} {ui.items.length === 1 ? 'onderdeel' : 'onderdelen'} · {ui.pieces} stuks
                            </p>
                        )}
                    </div>
                    <Link href={home().url} className="text-body font-semibold text-primary hover:underline">
                        Verder winkelen
                    </Link>
                </div>

                {messages.length > 0 && (
                    <Alert tone="warning" title={`${messages.length} ${messages.length === 1 ? 'onderdeel' : 'onderdelen'} aangepast`} className="mb-4">
                        <ul className="list-disc pl-4">
                            {messages.map((message) => (
                                <li key={message}>{message}</li>
                            ))}
                        </ul>
                    </Alert>
                )}

                {empty ? (
                    <EmptyState
                        mascot="ruimte"
                        title="Je mandje is nog leeg"
                        text="Zoek op onderdeelnummer, naam of kleur en bestel precies wat je nodig hebt."
                        action={<Button as="link" href={catalog.parts().url}>Zoek onderdelen</Button>}
                    />
                ) : (
                    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
                        <section aria-label="Onderdelen" className="flex flex-col gap-4">
                            <ShippingMeter subtotalEuros={ui.total} />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <CartFilterBar ui={ui} />
                                <CartActions ui={ui} />
                            </div>
                            <div className="rounded-lg border border-line bg-surface px-4">
                                <CartLines ui={ui} />
                            </div>
                        </section>

                        <aside aria-label="Overzicht" className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-raised lg:sticky lg:top-40">
                            <h2 className="text-h3 text-ink">Overzicht</h2>
                            <dl className="flex flex-col gap-2 text-body">
                                <div className="flex justify-between">
                                    <dt className="text-text">Subtotaal ({ui.pieces} stuks)</dt>
                                    <dd className="tabular-nums text-ink">{formatEuros(ui.total)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-text">Verzending</dt>
                                    <dd className="text-muted">Bij afrekenen</dd>
                                </div>
                                <div className="flex justify-between border-t border-line pt-2 text-h4">
                                    <dt className="text-ink">Totaal incl. btw</dt>
                                    <dd className="tabular-nums text-ink">{formatEuros(ui.total)}</dd>
                                </div>
                            </dl>
                            <Button as="link" href={checkout.show().url} size="lg" className="w-full">
                                Verder naar bestellen
                            </Button>
                            <div className="flex flex-col gap-2 border-t border-line pt-4 text-caption text-muted">
                                <span className="inline-flex items-center gap-1.5">
                                    <LockSimpleIcon size={14} aria-hidden="true" />
                                    Veilig betalen met
                                </span>
                                <PaymentBadges />
                            </div>
                        </aside>
                    </div>
                )}

                {cross_sell && cross_sell.data.length > 0 && (
                    <section className="mt-12 border-t border-line pt-10">
                        <SectionHeading title="Nog iets vergeten?" lead="Veel besteld, direct leverbaar." />
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                            {cross_sell.data.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </section>
                )}
            </Container>

            {!empty && (
                <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-surface px-4 py-3 shadow-float lg:hidden">
                    <div className="flex-1">
                        <p className="text-caption text-muted">Totaal</p>
                        <p className="text-h4 tabular-nums text-ink">{formatEuros(ui.total)}</p>
                    </div>
                    <Button as="link" href={checkout.show().url} size="lg">
                        Bestellen
                    </Button>
                </div>
            )}
        </>
    );
}
