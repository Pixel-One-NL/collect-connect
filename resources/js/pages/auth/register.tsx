import { Link, useForm } from '@inertiajs/react';

import AuthCard from '@/components/Account/AuthCard';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import PasswordInput from '@/components/UI/PasswordInput';
import { login, register } from '@/routes';

export default function Register() {
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });

    return (
        <AuthCard
            title="Account aanmaken"
            lead="Sneller afrekenen en al je bestellingen op één plek."
            footer={
                <>
                    Al een account?{' '}
                    <Link href={login.url()} className="font-semibold text-primary hover:underline">
                        Inloggen
                    </Link>
                </>
            }
        >
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(register.url(), { onFinish: () => form.reset('password', 'password_confirmation') });
                }}
            >
                <Input label="Naam" name="name" autoComplete="name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} error={form.errors.name} required />
                <Input label="E-mailadres" name="email" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} required />
                <PasswordInput
                    label="Wachtwoord"
                    name="password"
                    autoComplete="new-password"
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                    required
                />
                <PasswordInput
                    label="Herhaal wachtwoord"
                    name="password_confirmation"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                    error={form.errors.password_confirmation}
                    required
                />
                <Button type="submit" size="lg" loading={form.processing} className="w-full">
                    Account aanmaken
                </Button>
            </form>
        </AuthCard>
    );
}
