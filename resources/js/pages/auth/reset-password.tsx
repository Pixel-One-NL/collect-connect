import { useForm } from '@inertiajs/react';

import AuthCard from '@/components/Account/AuthCard';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import PasswordInput from '@/components/UI/PasswordInput';
import passwordRoutes from '@/routes/password';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const form = useForm({ token, email, password: '', password_confirmation: '' });

    return (
        <AuthCard title="Nieuw wachtwoord kiezen">
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(passwordRoutes.update.url());
                }}
            >
                <Input label="E-mailadres" name="email" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} required />
                <PasswordInput
                    label="Nieuw wachtwoord"
                    name="password"
                    autoComplete="new-password"
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                    required
                />
                <PasswordInput
                    label="Herhaal nieuw wachtwoord"
                    name="password_confirmation"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                    error={form.errors.password_confirmation}
                    required
                />
                <Button type="submit" size="lg" loading={form.processing} className="w-full">
                    Wachtwoord opslaan
                </Button>
            </form>
        </AuthCard>
    );
}
