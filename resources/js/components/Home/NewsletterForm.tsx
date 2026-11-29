import { useForm } from '@inertiajs/react';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { useState } from 'react';

import Container from '@/components/Container';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import newsletter from '@/routes/newsletter';

type Source = 'home' | 'blog' | 'footer' | 'account';

/** Newsletter sign-up with a hidden honeypot field. */
export function NewsletterForm({ source, onDark = false, stacked = false }: { source: Source; onDark?: boolean; stacked?: boolean }) {
    const form = useForm({ email: '', source, website: '' });
    const [done, setDone] = useState(false);

    if (done) {
        return (
            <p role="status" className={onDark ? 'text-body-lg text-white' : 'text-body-lg text-ink'}>
                Bedankt! Je staat op de lijst.
            </p>
        );
    }

    return (
        <form
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                form.post(newsletter.store.url(), { preserveScroll: true, onSuccess: () => setDone(true) });
            }}
            className={stacked ? 'flex w-full flex-col gap-2' : 'flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-start'}
        >
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                <label>
                    Website
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={(event) => form.setData('website', event.target.value)} />
                </label>
            </div>
            <Input
                type="email"
                name="email"
                autoComplete="email"
                label="E-mailadres"
                hideLabel
                size="lg"
                placeholder="jouw@e-mailadres.nl"
                required
                value={form.data.email}
                onChange={(event) => form.setData('email', event.target.value)}
                error={form.errors.email}
                leading={<EnvelopeSimpleIcon size={18} aria-hidden="true" />}
                className="flex-1"
            />
            <Button type="submit" size="lg" loading={form.processing}>
                Aanmelden
            </Button>
        </form>
    );
}

/** Home newsletter band. */
export default function NewsletterSection() {
    return (
        <section aria-labelledby="newsletter-title" className="bg-tint py-14">
            <Container className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                    <p className="eyebrow mb-1 text-primary">Nieuwsbrief</p>
                    <h2 id="newsletter-title" className="text-h2 text-ink">
                        Als eerste weten wat er binnen is
                    </h2>
                    <p className="mt-1 text-body-lg text-text">Nieuwe onderdelen, aanbiedingen en bouwtips. Hooguit één keer per maand, afmelden kan altijd.</p>
                </div>
                <NewsletterForm source="home" />
            </Container>
        </section>
    );
}
