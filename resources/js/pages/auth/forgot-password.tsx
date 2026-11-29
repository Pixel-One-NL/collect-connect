import { Link, useForm } from '@inertiajs/react';

import AuthCard from '@/components/Account/AuthCard';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import { login } from '@/routes';
import passwordRoutes from '@/routes/password';

export default function ForgotPassword() {
    const form = useForm({ email: '' });

    return (
        <AuthCard
            title="Wachtwoord vergeten"
            lead="Vul je e-mailadres in, dan sturen we je een link om een nieuw wachtwoord te kiezen."
            footer={
                <Link href={login.url()} className="font-semibold text-primary hover:underline">
                    Terug naar inloggen
                </Link>
            }
        >
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(passwordRoutes.email.url());
                }}
            >
                <Input label="E-mailadres" name="email" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} required />
                <Button type="submit" size="lg" loading={form.processing} className="w-full">
                    Herstellink versturen
                </Button>
            </form>
        </AuthCard>
    );
}
