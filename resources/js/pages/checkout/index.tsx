import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { LockSimpleIcon } from '@phosphor-icons/react/dist/csr/LockSimple';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

import CheckoutLayout from '@/components/Layout/CheckoutLayout';
import { CHECKOUT_STEPS } from '@/components/Cart/steps';
import LoginDialog from '@/components/Checkout/LoginDialog';
import Container from '@/components/Container';
import ProductImage from '@/components/Shop/Products/ProductImage';
import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import Checkbox from '@/components/UI/Checkbox';
import Collapsible from '@/components/UI/Collapsible';
import Fieldset from '@/components/UI/Fieldset';
import Input from '@/components/UI/Input';
import PasswordInput from '@/components/UI/PasswordInput';
import RadioGroup, { RadioCard, RadioItem } from '@/components/UI/RadioGroup';
import Select from '@/components/UI/Select';
import StepNav from '@/components/UI/StepNav';
import Textarea from '@/components/UI/Textarea';
import { formatCents, formatEuros } from '@/lib/format';
import cart from '@/routes/cart';
import checkout from '@/routes/checkout';
import pages from '@/routes/pages';
import type { CartItem } from '@/types';

type Address = {
    id: number;
    name: string;
    company: string | null;
    email: string | null;
    phone: string | null;
    line1: string;
    line2: string | null;
    house_number: string | null;
    house_addition: string | null;
    postal_code: string;
    city: string;
    country_code: string;
    is_default: boolean;
};

type ShippingOption = { id: number; name: string; price_cents: number; track_trace: boolean };
type PaymentOption = { id: string; label: string };

type Props = {
    checkoutToken: string;
    addresses: Address[];
    countries: string[];
    shippingError: string | null;
    items: CartItem[];
    subtotal: number;
    shippingMethods: ShippingOption[];
    paymentMethods: PaymentOption[];
    defaultAddress: Address | null;
    user: { name: string; email: string } | null;
    country: string;
};

const countryNames = new Intl.DisplayNames(['nl'], { type: 'region' });

function splitName(name?: string | null): { first: string; last: string } {
    const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
    return { first: parts[0] ?? '', last: parts.slice(1).join(' ') };
}

function StepHeading({ number, title }: { number: number; title: string }) {
    return (
        <span className="flex items-center gap-3">
            <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-ink text-caption font-bold text-white">
                {number}
            </span>
            {title}
        </span>
    );
}

export default function CheckoutPage({ checkoutToken, addresses, countries, shippingError, items, subtotal, shippingMethods, paymentMethods, defaultAddress, user, country }: Props) {
    const { shop, errors: pageErrors } = usePage().props as unknown as { shop: { freeShippingFrom: number | null }; errors: Record<string, string> };
    const [loadingRates, setLoadingRates] = useState(false);
    const errorSummary = useRef<HTMLDivElement>(null);
    const name = splitName(defaultAddress?.name ?? user?.name);
    const countryOptions = useMemo(() => (countries.length ? countries : ['NL']).map((code) => ({ value: code, label: countryNames.of(code) ?? code })), [countries]);

    const form = useForm({
        checkout_token: checkoutToken,
        save_address: false,
        first_name: name.first,
        last_name: name.last,
        email: defaultAddress?.email ?? user?.email ?? '',
        phone: defaultAddress?.phone ?? '',
        company: defaultAddress?.company ?? '',
        line1: defaultAddress?.line1 ?? '',
        line2: defaultAddress?.line2 ?? '',
        house_number: defaultAddress?.house_number ?? '',
        house_addition: defaultAddress?.house_addition ?? '',
        postal_code: defaultAddress?.postal_code ?? '',
        city: defaultAddress?.city ?? '',
        country_code: defaultAddress?.country_code ?? country,
        billing_same_as_shipping: true,
        billing: { name: '', company: '', vat_number: '', line1: '', house_number: '', house_addition: '', postal_code: '', city: '', country_code: country },
        shipping_method_id: shippingMethods[0]?.id ?? 0,
        payment_method: paymentMethods[0]?.id ?? '',
        customer_note: '',
        create_account: false,
        password: '',
        password_confirmation: '',
        newsletter: false,
        accept_terms: false,
    });

    useEffect(() => {
        form.setData((data) => ({
            ...data,
            checkout_token: checkoutToken,
            shipping_method_id: (shippingMethods.find((method) => method.id === data.shipping_method_id) ?? shippingMethods[0])?.id ?? 0,
            payment_method: (paymentMethods.find((method) => method.id === data.payment_method) ?? paymentMethods[0])?.id ?? '',
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shippingMethods, paymentMethods, checkoutToken]);

    const errors = { ...pageErrors, ...form.errors } as Record<string, string | undefined>;
    const errorCount = Object.values(errors).filter(Boolean).length;
    const selectedShipping = shippingMethods.find((method) => method.id === form.data.shipping_method_id);
    const shippingCents = selectedShipping?.price_cents ?? 0;
    const subtotalCents = Math.round(subtotal * 100);
    const totalCents = subtotalCents + shippingCents;
    const pieces = items.reduce((sum, item) => sum + item.quantity, 0);

    const changeCountry = (code: string) => {
        form.setData('country_code', code);
        setLoadingRates(true);
        router.get(checkout.show.url({ query: { country: code } }), {}, { preserveState: true, preserveScroll: true, only: ['shippingMethods', 'paymentMethods', 'shippingError', 'country'], onFinish: () => setLoadingRates(false) });
    };

    const useAddress = (id: string) => {
        const address = addresses.find((item) => String(item.id) === id);
        if (!address) {
            return;
        }
        const split = splitName(address.name);
        form.setData((data) => ({
            ...data,
            first_name: split.first,
            last_name: split.last,
            company: address.company ?? '',
            phone: address.phone ?? data.phone,
            line1: address.line1,
            line2: address.line2 ?? '',
            house_number: address.house_number ?? '',
            house_addition: address.house_addition ?? '',
            postal_code: address.postal_code,
            city: address.city,
            country_code: address.country_code,
        }));
        if (address.country_code !== form.data.country_code) {
            changeCountry(address.country_code);
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (loadingRates || !shippingMethods.length || !paymentMethods.length || shippingError) {
            return;
        }
        form.transform((data) => ({ ...data, name: `${data.first_name} ${data.last_name}`.trim() }));
        form.post(checkout.store.url(), {
            preserveScroll: true,
            onError: () => window.requestAnimationFrame(() => errorSummary.current?.focus()),
        });
    };

    const field = (key: keyof typeof form.data) => ({
        value: form.data[key] as string,
        onChange: (event: { target: { value: string } }) => form.setData(key, event.target.value as never),
        error: errors[key],
        name: key,
    });

    const billing = (key: keyof typeof form.data.billing) => ({
        value: form.data.billing[key],
        onChange: (event: { target: { value: string } }) => form.setData('billing', { ...form.data.billing, [key]: event.target.value }),
        error: errors[`billing.${key}`],
        name: `billing.${key}`,
    });

    return (
        <>
            <Head title="Afrekenen" />
            <Container className="max-w-6xl pb-16 pt-6">
                <StepNav steps={CHECKOUT_STEPS} current={1} className="mb-6" />
                <h1 className="mb-6 text-h1 text-ink max-sm:text-h2">Afrekenen</h1>

                <form onSubmit={submit} noValidate className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
                    <div className="flex flex-col gap-6">
                        {errorCount > 0 && (
                            <div ref={errorSummary} tabIndex={-1} className="outline-none">
                                <Alert tone="danger" role="alert" title="Nog niet alles is ingevuld">
                                    {errors.cart ?? `${errorCount === 1 ? '1 veld vraagt' : `${errorCount} velden vragen`} nog je aandacht. Controleer de rood gemarkeerde velden.`}
                                </Alert>
                            </div>
                        )}

                        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
                            <Fieldset legend={<StepHeading number={1} title="Je gegevens" />}>
                                {!user && <div className="-mt-2">{<LoginDialog />}</div>}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input label="E-mailadres" type="email" autoComplete="email" required description="Voor je bevestiging en track & trace." {...field('email')} className="sm:col-span-2" />
                                    <Input label="Telefoonnummer" type="tel" autoComplete="tel" optional {...field('phone')} />
                                </div>
                                {!user && (
                                    <>
                                        <Checkbox label="Maak een account aan om je bestellingen terug te zien" checked={form.data.create_account} onCheckedChange={(checked) => form.setData('create_account', checked)} />
                                        {form.data.create_account && (
                                            <div className="grid animate-rise-in gap-4 sm:grid-cols-2">
                                                <PasswordInput label="Wachtwoord" autoComplete="new-password" description="Minimaal 8 tekens." {...field('password')} />
                                                <PasswordInput label="Herhaal wachtwoord" autoComplete="new-password" {...field('password_confirmation')} />
                                            </div>
                                        )}
                                    </>
                                )}
                            </Fieldset>
                        </section>

                        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
                            <Fieldset legend={<StepHeading number={2} title="Bezorgadres" />}>
                                {addresses.length > 0 && (
                                    <Select
                                        label="Opgeslagen adres"
                                        placeholder="Kies een opgeslagen adres"
                                        onValueChange={useAddress}
                                        options={addresses.map((address) => ({ value: String(address.id), label: `${address.name} — ${address.line1} ${address.house_number ?? ''}, ${address.city}` }))}
                                    />
                                )}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Input label="Voornaam" autoComplete="given-name" required {...field('first_name')} error={errors.first_name ?? errors.name} />
                                    <Input label="Achternaam" autoComplete="family-name" required {...field('last_name')} />
                                    <Input label="Bedrijfsnaam" autoComplete="organization" optional {...field('company')} className="sm:col-span-2" />
                                </div>
                                {countryOptions.length <= 3 ? (
                                    <RadioGroup value={form.data.country_code} onValueChange={changeCountry} aria-label="Land" className="flex-row flex-wrap gap-6">
                                        {countryOptions.map((option) => (
                                            <RadioItem key={option.value} value={option.value} label={option.label} />
                                        ))}
                                    </RadioGroup>
                                ) : (
                                    <Select label="Land" value={form.data.country_code} onValueChange={changeCountry} options={countryOptions} error={errors.country_code} />
                                )}
                                <div className="grid gap-4 sm:grid-cols-[1fr_8rem_8rem]">
                                    <Input label="Straat" autoComplete="address-line1" required {...field('line1')} />
                                    <Input label="Huisnummer" autoComplete="address-line2" required inputMode="numeric" {...field('house_number')} />
                                    <Input label="Toevoeging" optional {...field('house_addition')} />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                                    <Input label="Postcode" autoComplete="postal-code" required placeholder={form.data.country_code === 'BE' ? '1000' : '1234 AB'} {...field('postal_code')} />
                                    <Input label="Plaats" autoComplete="address-level2" required {...field('city')} />
                                </div>
                                {(user || form.data.create_account) && (
                                    <Checkbox label="Bewaar dit adres in mijn account" checked={form.data.save_address} onCheckedChange={(checked) => form.setData('save_address', checked)} />
                                )}
                                <Collapsible
                                    open={!form.data.billing_same_as_shipping}
                                    onOpenChange={(open) => form.setData('billing_same_as_shipping', !open)}
                                    trigger={(open) => <span className="text-body font-semibold text-primary">{open ? 'Factuuradres is gelijk aan bezorgadres' : 'Factuuradres is anders'}</span>}
                                    panelClassName="pt-4"
                                >
                                    <Fieldset legend="Factuuradres" className="rounded-lg bg-surface-soft p-4">
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Input label="Naam" autoComplete="billing name" {...billing('name')} />
                                            <Input label="Bedrijfsnaam" optional autoComplete="billing organization" {...billing('company')} />
                                            <Input label="Btw-nummer" optional placeholder="NL123456789B01" {...billing('vat_number')} className="sm:col-span-2" />
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-[1fr_8rem_8rem]">
                                            <Input label="Straat" autoComplete="billing address-line1" {...billing('line1')} />
                                            <Input label="Huisnummer" {...billing('house_number')} />
                                            <Input label="Toevoeging" optional {...billing('house_addition')} />
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-[10rem_1fr_12rem]">
                                            <Input label="Postcode" autoComplete="billing postal-code" {...billing('postal_code')} />
                                            <Input label="Plaats" autoComplete="billing address-level2" {...billing('city')} />
                                            <Select
                                                label="Land"
                                                value={form.data.billing.country_code}
                                                onValueChange={(code) => form.setData('billing', { ...form.data.billing, country_code: code })}
                                                options={countryOptions}
                                            />
                                        </div>
                                    </Fieldset>
                                </Collapsible>
                            </Fieldset>
                        </section>

                        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
                            <Fieldset legend={<StepHeading number={3} title="Verzending" />}>
                                {shippingError ? (
                                    <Alert tone="warning">{shippingError}</Alert>
                                ) : (
                                    <RadioGroup
                                        value={String(form.data.shipping_method_id)}
                                        onValueChange={(id) => form.setData('shipping_method_id', Number(id))}
                                        aria-label="Verzendmethode"
                                        className={loadingRates ? 'opacity-60 transition-opacity' : 'transition-opacity'}
                                    >
                                        {shippingMethods.map((method) => (
                                            <RadioCard key={method.id} value={String(method.id)}>
                                                <span className="flex items-baseline justify-between gap-3">
                                                    <span className="font-semibold text-ink">{method.name}</span>
                                                    <span className="font-semibold tabular-nums text-ink">{method.price_cents === 0 ? 'Gratis' : formatCents(method.price_cents)}</span>
                                                </span>
                                                <span className="block text-caption text-muted">{method.track_trace ? 'Met track & trace' : 'Zonder track & trace'}</span>
                                            </RadioCard>
                                        ))}
                                    </RadioGroup>
                                )}
                                {shop.freeShippingFrom && subtotalCents < shop.freeShippingFrom && (
                                    <p className="text-caption text-muted">Nog {formatCents(shop.freeShippingFrom - subtotalCents)} tot gratis verzending.</p>
                                )}
                            </Fieldset>
                        </section>

                        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
                            <Fieldset legend={<StepHeading number={4} title="Betalen" />}>
                                <RadioGroup value={form.data.payment_method} onValueChange={(id) => form.setData('payment_method', id)} aria-label="Betaalmethode" className="grid gap-2 sm:grid-cols-2">
                                    {paymentMethods.map((method) => (
                                        <RadioCard key={method.id} value={method.id}>
                                            <span className="font-semibold text-ink">{method.label}</span>
                                        </RadioCard>
                                    ))}
                                </RadioGroup>
                                {errors.payment_method && <p className="text-caption text-danger">{errors.payment_method}</p>}
                                <Textarea label="Opmerking bij je bestelling" optional maxLength={300} showCount {...field('customer_note')} />
                                <div className="flex flex-col gap-3">
                                    <Checkbox label="Stuur mij de nieuwsbrief (één mail per maand)" checked={form.data.newsletter} onCheckedChange={(checked) => form.setData('newsletter', checked)} />
                                    <div>
                                        <Checkbox
                                            required
                                            checked={form.data.accept_terms}
                                            onCheckedChange={(checked) => form.setData('accept_terms', checked)}
                                            label={
                                                <>
                                                    Ik ga akkoord met de{' '}
                                                    <Link href={pages.show('algemene-voorwaarden').url} className="text-primary underline" target="_blank">
                                                        algemene voorwaarden
                                                    </Link>{' '}
                                                    en het{' '}
                                                    <Link href={pages.show('privacy').url} className="text-primary underline" target="_blank">
                                                        privacybeleid
                                                    </Link>
                                                </>
                                            }
                                        />
                                        {errors.accept_terms && <p className="mt-1 pl-7 text-caption text-danger">{errors.accept_terms}</p>}
                                    </div>
                                </div>
                            </Fieldset>
                        </section>

                        <div className="flex flex-col gap-1 text-caption text-muted sm:items-end sm:text-right">
                            <p className="text-body text-ink">
                                Te betalen: <strong className="tabular-nums">{formatCents(totalCents)}</strong> incl. btw
                            </p>
                            <p>
                                Je hebt 14 dagen bedenktijd. Lees meer over je{' '}
                                <Link href={pages.show('retourneren').url} className="text-primary underline" target="_blank">
                                    herroepingsrecht
                                </Link>{' '}
                                en de{' '}
                                <Link href={pages.show('algemene-voorwaarden').url} className="text-primary underline" target="_blank">
                                    algemene voorwaarden
                                </Link>
                                .
                            </p>
                        </div>
                        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <Link href={cart.show().url} className="text-center text-body font-semibold text-primary hover:underline">
                                Terug naar mandje
                            </Link>
                            <Button type="submit" size="lg" loading={form.processing} disabled={loadingRates || Boolean(shippingError)}>
                                <LockSimpleIcon size={18} />
                                Bestelling met betalingsverplichting
                            </Button>
                        </div>
                    </div>

                    <aside aria-label="Je bestelling" className="lg:sticky lg:top-6">
                        <Collapsible
                            defaultOpen
                            className="rounded-xl border border-line bg-surface p-5 shadow-raised"
                            triggerClassName="flex w-full items-baseline justify-between text-left"
                            trigger={(open) => (
                                <>
                                    <span className="text-h3 text-ink">Je bestelling</span>
                                    <span className="text-caption text-muted">{open ? 'Verberg' : `${items.length} onderdelen · ${formatCents(totalCents)}`}</span>
                                </>
                            )}
                        >
                            <ul className="mt-4 flex max-h-80 flex-col gap-3 overflow-y-auto pr-1">
                                {items.map((item) => (
                                    <li key={item.id} className="flex items-center gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-soft">
                                            <ProductImage src={item.image} alt="" className="size-full p-0.5" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-body font-medium text-ink">{item.name}</span>
                                            <span className="text-caption text-muted">
                                                {item.color ? `${item.color} · ` : ''}
                                                {item.quantity} × {formatEuros(item.price)}
                                            </span>
                                        </span>
                                        <span className="text-body tabular-nums text-ink">{formatEuros(item.price * item.quantity)}</span>
                                    </li>
                                ))}
                            </ul>
                            <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-body">
                                <div className="flex justify-between">
                                    <dt className="text-text">Subtotaal ({pieces} stuks)</dt>
                                    <dd className="tabular-nums">{formatCents(subtotalCents)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-text">Verzending</dt>
                                    <dd className="tabular-nums">{selectedShipping ? (shippingCents === 0 ? 'Gratis' : formatCents(shippingCents)) : '—'}</dd>
                                </div>
                                <div className="flex justify-between border-t border-line pt-2 text-h4">
                                    <dt>Totaal incl. btw</dt>
                                    <dd className="tabular-nums">{formatCents(totalCents)}</dd>
                                </div>
                                <p className="text-right text-caption text-muted">Waarvan btw {formatCents(Math.round((totalCents * 21) / 121))}</p>
                            </dl>
                        </Collapsible>
                    </aside>
                </form>
            </Container>
        </>
    );
}

CheckoutPage.layout = (page: React.ReactNode) => <CheckoutLayout>{page}</CheckoutLayout>;
