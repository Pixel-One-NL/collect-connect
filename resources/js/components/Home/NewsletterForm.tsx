import { Link, useForm } from '@inertiajs/react';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { useState } from 'react';

import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import { cn } from '@/lib/cn';
import newsletter from '@/routes/newsletter';
import pages from '@/routes/pages';

type Source = 'home' | 'blog' | 'footer' | 'account';

/** Newsletter sign-up with a hidden honeypot field. `onPrimary` is the version for the blue footer card. */
export function NewsletterForm({ source, onPrimary = false, stacked = false }: { source: Source; onPrimary?: boolean; stacked?: boolean }) {
    const form = useForm({ email: '', source, website: '' });
    const [done, setDone] = useState(false);

    if (done) {
        return onPrimary ? (
            <div role="status">
                <p className="flex h-11 items-center gap-3 rounded-md bg-white/15 px-4 text-body-lg font-semibold text-white">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white text-primary">
                        <CheckIcon size={14} weight="bold" aria-hidden="true" />
                    </span>
                    Bedankt voor je aanmelding!
                </p>
                <p className="mt-2.5 text-caption text-on-primary-muted">Je staat op de lijst.</p>
            </div>
        ) : (
            <p role="status" className="text-body-lg text-ink">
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
                    leading={onPrimary ? undefined : <EnvelopeSimpleIcon size={18} aria-hidden="true" />}
                    className={cn('flex-1', onPrimary && '[&_.text-danger]:text-white')}
                    inputClassName={onPrimary ? 'border-transparent' : undefined}
                />
                <Button type="submit" size="lg" variant={onPrimary ? 'dark' : 'primary'} loading={form.processing}>
                    Aanmelden
                </Button>
            </form>
            {onPrimary && (
                <p className="mt-2.5 text-caption text-on-primary-muted">
                    Je kunt je altijd afmelden. Lees onze{' '}
                    <Link href={pages.show('privacy').url} className="text-white underline underline-offset-2">
                        privacyverklaring
                    </Link>
                    .
                </p>
            )}
        </div>
    );
}
