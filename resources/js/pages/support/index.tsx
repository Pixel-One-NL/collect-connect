import { Head, Link } from '@inertiajs/react';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
import { CreditCardIcon } from '@phosphor-icons/react/dist/csr/CreditCard';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';
import { useMemo, useState, type ReactNode } from 'react';

import Container from '@/components/Container';
import ContactOptions from '@/components/Content/ContactOptions';
import FaqList, { type FaqItem } from '@/components/Content/FaqList';
import OrderTrackingForm from '@/components/Content/OrderTrackingForm';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Card from '@/components/UI/Card';
import EmptyState from '@/components/UI/EmptyState';
import IconTile from '@/components/UI/IconTile';
import Input from '@/components/UI/Input';
import Mascot from '@/components/UI/Mascot';
import { contact, home } from '@/routes';
import pages from '@/routes/pages';

type FaqCategory = { id: number; name: string; slug: string; description: string | null; faqs: FaqItem[] };

const TOPICS: { title: string; text: string; href: string; icon: ReactNode }[] = [
    { title: 'Bestelling volgen', text: 'Bekijk waar je pakket is.', href: '#bestelling-volgen', icon: <PackageIcon size={22} aria-hidden="true" /> },
    { title: 'Verzending', text: 'Kosten, levertijd en landen.', href: pages.show.url('verzending'), icon: <TruckIcon size={22} aria-hidden="true" /> },
    { title: 'Retourneren', text: 'Zo stuur je iets terug.', href: pages.show.url('retourneren'), icon: <ArrowUUpLeftIcon size={22} aria-hidden="true" /> },
    { title: 'Betalen', text: 'Betaalmethoden en facturen.', href: '#betalen', icon: <CreditCardIcon size={22} aria-hidden="true" /> },
];

/** Case-insensitive match on question and answer text. */
function matches(faq: FaqItem, term: string): boolean {
    const plain = `${faq.question} ${faq.answer.replace(/<[^>]+>/g, ' ')}`.toLowerCase();

    return term.split(/\s+/).every((word) => plain.includes(word));
}

export default function Support({ categories }: { categories: FaqCategory[] }) {
    const [query, setQuery] = useState('');
    const term = query.trim().toLowerCase();
    const filtered = useMemo(
        () => categories.map((category) => ({ ...category, faqs: term === '' ? category.faqs : category.faqs.filter((faq) => matches(faq, term)) })).filter((category) => category.faqs.length > 0),
        [categories, term],
    );

    return (
        <>
            <Head title="Klantenservice" />
            <section className="bg-tint">
                <Container className="flex items-end gap-6 pb-10 pt-4">
                    <div className="min-w-0 flex-1">
                        <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: 'Klantenservice' }]} />
                        <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">Hoe kunnen we helpen?</h1>
                        <p className="mt-2 max-w-2xl text-body-lg text-text">Zoek in de veelgestelde vragen, volg je bestelling of neem contact met ons op.</p>
                        <Input
                            type="search"
                            label="Zoek in de veelgestelde vragen"
                            hideLabel
                            placeholder="Waar heb je een vraag over?"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            leading={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
                            size="lg"
                            className="mt-5 max-w-xl"
                        />
                    </div>
                    <Mascot name="ontdekker" width={180} height={180} priority decorative className="-mb-10 hidden w-40 shrink-0 md:block" />
                </Container>
            </section>

            <Container className="flex flex-col gap-12 py-10">
                {term === '' && (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Onderwerpen">
                        {TOPICS.map((topic) => (
                            <li key={topic.title}>
                                <Link
                                    // Falls back to all questions when the payment category has none.
                                    href={topic.href === '#betalen' && !categories.some((category) => category.slug === 'betalen') ? '#veelgestelde-vragen' : topic.href}
                                    className="flex h-full items-start gap-3 rounded-lg border border-line bg-surface p-4 shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised"
                                >
                                    <IconTile>{topic.icon}</IconTile>
                                    <span>
                                        <span className="block text-h4 text-ink">{topic.title}</span>
                                        <span className="text-body text-text">{topic.text}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <section id="veelgestelde-vragen" aria-labelledby="faq-title" className="flex scroll-mt-28 flex-col gap-8">
                        <h2 id="faq-title" className="text-h2 text-ink">
                            Veelgestelde vragen
                        </h2>
                        {filtered.length === 0 ? (
                            <EmptyState
                                mascot="duiker"
                                title="Geen antwoord gevonden"
                                text={`We vonden niets voor “${query}”. Stel je vraag gerust via het contactformulier.`}
                                action={
                                    <Link href={contact.url()} className="font-semibold text-primary hover:underline">
                                        Naar het contactformulier
                                    </Link>
                                }
                            />
                        ) : (
                            filtered.map((category) => (
                                <div key={category.id} id={category.slug} className="flex scroll-mt-28 flex-col gap-3">
                                    <h3 className="text-h3 text-ink">{category.name}</h3>
                                    {category.description && <p className="-mt-2 text-body text-muted">{category.description}</p>}
                                    <FaqList faqs={category.faqs} headingLevel="h4" />
                                </div>
                            ))
                        )}
                    </section>

                    <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
                        <Card padded as="section" id="bestelling-volgen" aria-labelledby="tracking-title" className="flex scroll-mt-28 flex-col gap-3">
                            <h2 id="tracking-title" className="text-h3 text-ink">
                                Bestelling volgen
                            </h2>
                            <p className="text-body text-text">Vul je bestelnummer en de postcode van het bezorgadres in.</p>
                            <OrderTrackingForm />
                        </Card>
                        <Card padded as="section" aria-labelledby="contact-title" className="flex flex-col gap-4">
                            <h2 id="contact-title" className="text-h3 text-ink">
                                Contact
                            </h2>
                            <ContactOptions />
                        </Card>
                    </aside>
                </div>
            </Container>
        </>
    );
}
