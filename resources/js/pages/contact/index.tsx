import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { useState } from 'react';

import Container from '@/components/Container';
import ContactOptions from '@/components/Content/ContactOptions';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Checkbox from '@/components/UI/Checkbox';
import Input from '@/components/UI/Input';
import Select from '@/components/UI/Select';
import Textarea from '@/components/UI/Textarea';
import { contact, home } from '@/routes';
import pages from '@/routes/pages';
import support from '@/routes/support';

type Props = {
    subjects: { value: string; label: string }[];
    subject: string | null;
    prefill: { name: string; email: string };
};

const MESSAGE_MAX = 3000;

export default function Contact({ subjects, subject, prefill }: Props) {
    const { shop } = usePage().props;
    const hasOtherOptions = Boolean(shop.contact.email || shop.contact.phone);
    const [sent, setSent] = useState(false);
    const form = useForm({ ...prefill, subject: subject ?? '', order_number: '', message: '', privacy: false, website: '' });
    const asksForOrder = form.data.subject === 'bestelling' || form.data.subject === 'retour';

    return (
        <>
            <Head title="Contact" />
            <section className="bg-tint">
                <Container className="pb-8 pt-4">
                    <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: 'Klantenservice', href: support.index.url() }, { label: 'Contact' }]} />
                    <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">Neem contact op</h1>
                    <p className="mt-2 max-w-2xl text-body-lg text-text">
                        Misschien staat je antwoord al bij de{' '}
                        <Link href={support.index.url()} className="font-semibold text-primary hover:underline">
                            veelgestelde vragen
                        </Link>
                        . Anders helpen we je graag via het formulier.
                    </p>
                </Container>
            </section>

            <Container className="grid gap-8 py-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card padded className="p-6 sm:p-8">
                    {sent ? (
                        <div role="status" className="flex animate-rise-in flex-col items-start gap-3">
                            <CheckCircleIcon size={40} weight="fill" className="text-success" aria-hidden="true" />
                            <h2 className="text-h2 text-ink">Bedankt voor je bericht</h2>
                            <p className="text-body-lg text-text">We reageren meestal binnen één werkdag op {form.data.email}.</p>
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    form.reset('message', 'order_number', 'privacy');
                                    setSent(false);
                                }}
                            >
                                Nog een bericht sturen
                            </Button>
                        </div>
                    ) : (
                        <form
                            noValidate
                            className="grid gap-4 sm:grid-cols-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post(contact.url(), { preserveScroll: true, onSuccess: () => setSent(true) });
                            }}
                        >
                            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                                <label>
                                    Website
                                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={(event) => form.setData('website', event.target.value)} />
                                </label>
                            </div>
                            <Input label="Naam" name="name" autoComplete="name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} error={form.errors.name} required />
                            <Input
                                label="E-mailadres"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                error={form.errors.email}
                                required
                            />
                            <Select
                                label="Onderwerp"
                                name="subject"
                                placeholder="Kies een onderwerp"
                                options={subjects}
                                value={form.data.subject || null}
                                onValueChange={(value) => form.setData('subject', value)}
                                error={form.errors.subject}
                            />
                            {asksForOrder && (
                                <Input
                                    label="Bestelnummer"
                                    name="order_number"
                                    optional
                                    placeholder="C2C-…"
                                    value={form.data.order_number}
                                    onChange={(event) => form.setData('order_number', event.target.value)}
                                    error={form.errors.order_number}
                                />
                            )}
                            <Textarea
                                label="Bericht"
                                name="message"
                                rows={6}
                                maxLength={MESSAGE_MAX}
                                showCount
                                description="Zoek je een onderdeel? Noem dan het nummer en de kleur."
                                value={form.data.message}
                                onChange={(event) => form.setData('message', event.target.value)}
                                error={form.errors.message}
                                required
                                className="sm:col-span-2"
                            />
                            <Checkbox
                                label={
                                    <>
                                        Ik geef toestemming om mijn gegevens te gebruiken om mijn vraag te beantwoorden (
                                        <Link href={pages.show.url('privacy')} className="font-semibold text-primary hover:underline">
                                            privacy
                                        </Link>
                                        ).
                                    </>
                                }
                                checked={form.data.privacy}
                                onCheckedChange={(value) => form.setData('privacy', value)}
                                className="sm:col-span-2"
                            />
                            {form.errors.privacy && <p className="-mt-2 text-caption text-danger sm:col-span-2">{form.errors.privacy}</p>}
                            <Button type="submit" size="lg" loading={form.processing} className="sm:col-span-2 sm:justify-self-start">
                                Bericht versturen
                            </Button>
                        </form>
                    )}
                </Card>
                {hasOtherOptions && (
                    <aside className="flex flex-col gap-4">
                        <Card padded className="flex flex-col gap-4">
                            <h2 className="text-h3 text-ink">Andere manieren</h2>
                            <ContactOptions withForm={false} />
                        </Card>
                    </aside>
                )}
            </Container>
        </>
    );
}
