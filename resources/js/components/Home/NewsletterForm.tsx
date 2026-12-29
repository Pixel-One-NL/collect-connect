import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import { cn } from '@/lib/cn';
import newsletter from '@/routes/newsletter';
import pages from '@/routes/pages';

type Source = 'home' | 'blog' | 'footer' | 'account';

/** Newsletter sign-up with a hidden honeypot field. `showPrivacy` adds the unsubscribe and privacy line. */
export function NewsletterForm({ source, showPrivacy = false, stacked = false }: { source: Source; showPrivacy?: boolean; stacked?: boolean }) {
    const form = useForm({ email: '', source, website: '' });
    const [done, setDone] = useState(false);

    if (done) {
        return (
            <p role="status" className="text-body-lg font-semibold text-ink">
                Bedankt! Je staat op de lijst.
            </p>
        );
    }

    return (
        <div className={stacked ? 'w-full' : 'w-full max-w-xl'}>
            <form
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(newsletter.store.url(), { preserveScroll: true, onSuccess: () => setDone(true) });
                }}
                className={cn('flex w-full flex-col gap-2', !stacked && 'sm:flex-row sm:items-start')}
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
                    placeholder="Je e-mailadres"
                    required
                    value={form.data.email}
                    onChange={(event) => form.setData('email', event.target.value)}
                    error={form.errors.email}
                    className="flex-1"
                />
                <Button type="submit" size="lg" loading={form.processing}>
                    Aanmelden
                </Button>
            </form>
            {showPrivacy && (
                <p className="mt-2.5 text-caption text-text">
                    Je kunt je altijd afmelden. Lees onze{' '}
                    <Link href={pages.show('privacy').url} className="text-ink underline underline-offset-2">
                        privacyverklaring
                    </Link>
                    .
                </p>
            )}
        </div>
    );
}
