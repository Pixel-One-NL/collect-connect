import { Link, useForm } from '@inertiajs/react';

import AuthCard from '@/components/Account/AuthCard';
import Button from '@/components/UI/Button';
import Checkbox from '@/components/UI/Checkbox';
import Input from '@/components/UI/Input';
import PasswordInput from '@/components/UI/PasswordInput';
import { login, register } from '@/routes';
import passwordRoutes from '@/routes/password';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });

    return (
        <AuthCard
            title="Inloggen"
            lead="Log in om je bestellingen en adressen te bekijken."
            footer={
                <>
                    Nog geen account?{' '}
                    <Link href={register.url()} className="font-semibold text-primary hover:underline">
                        Account aanmaken
                    </Link>
                </>
            }
        >
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(login.url(), { onFinish: () => form.reset('password') });
                }}
            >
                <Input label="E-mailadres" name="email" type="email" autoComplete="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} required />
                <PasswordInput
                    label="Wachtwoord"
                    name="password"
                    autoComplete="current-password"
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                    required
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Checkbox label="Ingelogd blijven" checked={form.data.remember} onCheckedChange={(value) => form.setData('remember', value)} />
                    <Link href={passwordRoutes.request.url()} className="text-body font-semibold text-primary hover:underline">
                        Wachtwoord vergeten?
                    </Link>
                </div>
                <Button type="submit" size="lg" loading={form.processing} className="w-full">
                    Inloggen
                </Button>
            </form>
        </AuthCard>
    );
}
