import { useForm } from '@inertiajs/react';

import AuthCard from '@/components/Account/AuthCard';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import unsubscribe from '@/routes/newsletter/unsubscribe';

export default function NewsletterUnsubscribe() {
    const form = useForm({ email: '' });

    return (
        <AuthCard title="Afmelden voor de nieuwsbrief" lead="Vul je e-mailadres in, dan sturen we je een link om je afmelding te bevestigen.">
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(unsubscribe.request.url(), { onSuccess: () => form.reset() });
                }}
            >
                <Input label="E-mailadres" name="email" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} required />
                <Button type="submit" size="lg" loading={form.processing} className="w-full">
                    Bevestigingslink versturen
                </Button>
            </form>
        </AuthCard>
    );
}
