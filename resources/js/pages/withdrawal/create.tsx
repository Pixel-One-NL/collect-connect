import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { useEffect, useRef, useState } from 'react';

import Container from '@/components/Container';
import Alert from '@/components/UI/Alert';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Input from '@/components/UI/Input';
import RadioGroup, { RadioItem } from '@/components/UI/RadioGroup';
import Textarea from '@/components/UI/Textarea';
import { home } from '@/routes';
import pages from '@/routes/pages';
import withdrawal from '@/routes/withdrawal';

type Props = {
    prefill: { name: string; email: string; order_number: string };
    /** Paid orders of the logged-in customer, offered as suggestions. */
    orderNumbers: string[];
};
type Scope = 'whole' | 'part';
type Receipt = { reference: string; submitted_at: string };
type Step = 'details' | 'confirm' | 'done';

const ITEMS_MAX = 3000;
const dateTime = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long', timeStyle: 'medium', timeZone: 'Europe/Amsterdam' });

/** Online withdrawal in two steps: fill in the details, then confirm. */
export default function CreateWithdrawal({ prefill, orderNumbers }: Props) {
    const { shop } = usePage().props;
    const form = useForm({ ...prefill, scope: 'whole' as Scope, items: '', website: '' });
    const [step, setStep] = useState<Step>('details');
    const [receipt, setReceipt] = useState<Receipt | null>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        heading.current?.focus();
    }, [step]);

    const review = () => {
        const errors = {
            ...(form.data.name.trim() === '' && { name: 'Vul je naam in.' }),
            ...(!/^\S+@\S+\.\S+$/.test(form.data.email.trim()) && { email: 'Vul een geldig e-mailadres in.' }),
            ...(form.data.order_number.trim() === '' && { order_number: 'Vul je bestelnummer in.' }),
            ...(form.data.scope === 'part' && form.data.items.trim() === '' && { items: 'Vul in welke artikelen je herroept.' }),
        };
        form.clearErrors();
        if (Object.keys(errors).length > 0) {
            form.setError(errors as Parameters<typeof form.setError>[0]);
            return;
        }
        setStep('confirm');
    };

    const confirm = () =>
        form.post(withdrawal.store.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: (page) => {
                setReceipt((page as unknown as { flash?: { withdrawal?: Receipt } }).flash?.withdrawal ?? null);
                setStep('done');
            },
            onError: () => setStep('details'),
        });

    return (
        <>
            <Head title="Overeenkomst ontbinden" />
            <section className="bg-tint">
                <Container className="pb-8 pt-4">
                    <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: 'Retourneren & herroepen', href: pages.show.url('retourneren') }, { label: 'Overeenkomst ontbinden' }]} />
                    <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">Hier de overeenkomst ontbinden</h1>
                    <p className="mt-2 max-w-2xl text-body-lg text-text">
                        Maak je bestelling ongedaan binnen {shop.returnDays} dagen na de dag van ontvangst. Je hebt geen account nodig en hoeft geen reden te geven.
                    </p>
                </Container>
            </section>

            <Container className="max-w-3xl py-10">
                <Card padded className="p-6 sm:p-8">
                    {step === 'details' && (
                        <form
                            noValidate
                            className="grid gap-5 sm:grid-cols-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                review();
                            }}
                        >
                            <h2 ref={heading} tabIndex={-1} className="text-h2 text-ink outline-none sm:col-span-2">
                                Stap 1: je gegevens
                            </h2>
                            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                                <label>
                                    Website
                                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={(event) => form.setData('website', event.target.value)} />
                                </label>
                            </div>
                            <Input label="Naam" name="name" autoComplete="name" maxLength={120} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} error={form.errors.name} required />
                            <Input
                                label="E-mailadres"
                                name="email"
                                type="email"
                                autoComplete="email"
                                description="Hier sturen we je bevestiging naartoe."
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                error={form.errors.email}
                                required
                            />
                            <Input
                                label="Bestelnummer"
                                name="order_number"
                                placeholder="C2C-…"
                                description="Dit staat in je bevestigingsmail."
                                list={orderNumbers.length > 0 ? 'order-numbers' : undefined}
                                maxLength={50}
                                value={form.data.order_number}
                                onChange={(event) => form.setData('order_number', event.target.value)}
                                error={form.errors.order_number}
                                required
                                className="sm:col-span-2"
                            />
                            {orderNumbers.length > 0 && (
                                <datalist id="order-numbers">
                                    {orderNumbers.map((number) => (
                                        <option key={number} value={number} />
                                    ))}
                                </datalist>
                            )}
                            <div className="flex flex-col gap-2 sm:col-span-2">
                                <p id="scope-label" className="text-body font-semibold text-ink">
                                    Wat wil je herroepen?
                                </p>
                                <RadioGroup<Scope> name="scope" aria-labelledby="scope-label" value={form.data.scope} onValueChange={(value) => form.setData('scope', value)}>
                                    <RadioItem value="whole" label="De hele bestelling" />
                                    <RadioItem value="part" label="Een deel van de bestelling" />
                                </RadioGroup>
                            </div>
                            {form.data.scope === 'part' && (
                                <Textarea
                                    label="Welke artikelen?"
                                    name="items"
                                    rows={5}
                                    maxLength={ITEMS_MAX}
                                    description="Zet elk artikel op een eigen regel, met het nummer, de kleur en het aantal."
                                    value={form.data.items}
                                    onChange={(event) => form.setData('items', event.target.value)}
                                    error={form.errors.items}
                                    required
                                    className="sm:col-span-2"
                                />
                            )}
                            <Button type="submit" size="lg" className="sm:col-span-2 sm:justify-self-start">
                                Verder
                            </Button>
                        </form>
                    )}

                    {step === 'confirm' && (
                        <div className="flex flex-col items-start gap-5">
                            <h2 ref={heading} tabIndex={-1} className="text-h2 text-ink outline-none">
                                Stap 2: controleer en bevestig
                            </h2>
                            <p className="text-body-lg text-text">
                                {form.data.scope === 'whole' ? 'Ik ontbind de overeenkomst voor mijn hele bestelling.' : 'Ik ontbind de overeenkomst voor de artikelen hieronder.'}
                            </p>
                            <dl className="grid w-full gap-x-6 gap-y-2 rounded-lg border border-line bg-surface-soft p-4 text-body sm:grid-cols-[auto_1fr]">
                                {[
                                    ['Naam', form.data.name],
                                    ['E-mailadres', form.data.email],
                                    ['Bestelnummer', form.data.order_number],
                                    ['Herroepen', form.data.scope === 'whole' ? 'De hele bestelling' : form.data.items],
                                ].map(([label, value]) => (
                                    <div key={label} className="contents">
                                        <dt className="font-semibold text-ink">{label}</dt>
                                        <dd className="min-w-0 whitespace-pre-line break-words text-text">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className="flex flex-wrap gap-3">
                                <Button size="lg" loading={form.processing} onClick={confirm}>
                                    Herroeping bevestigen
                                </Button>
                                <Button size="lg" variant="secondary" disabled={form.processing} onClick={() => setStep('details')}>
                                    Gegevens aanpassen
                                </Button>
                            </div>
                        </div>
                    )}

                    {step === 'done' && (
                        <div role="status" className="flex animate-rise-in flex-col items-start gap-3">
                            <CheckCircleIcon size={40} weight="fill" className="text-success" aria-hidden="true" />
                            <h2 ref={heading} tabIndex={-1} className="text-h2 text-ink outline-none">
                                We hebben je herroeping ontvangen
                            </h2>
                            {receipt && (
                                <p className="text-body-lg text-text">
                                    Ontvangen op {dateTime.format(new Date(receipt.submitted_at))}. Je kenmerk is <strong className="break-all text-ink">{receipt.reference}</strong>.
                                </p>
                            )}
                            <p className="text-body-lg text-text">We sturen een bevestiging naar {form.data.email}. Daarin staat ook hoe je de artikelen terugstuurt.</p>
                            <Alert title="Geen e-mail ontvangen?">Kijk in je map met ongewenste e-mail en controleer of je e-mailadres klopt. Bewaar in elk geval je kenmerk.</Alert>
                            <Link href={pages.show.url('retourneren')} className="font-semibold text-primary hover:underline">
                                Lees meer over retourneren
                            </Link>
                        </div>
                    )}
                </Card>
            </Container>
        </>
    );
}
