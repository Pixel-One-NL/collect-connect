import { useForm } from '@inertiajs/react';

import Button from '@/components/UI/Button';
import Dialog from '@/components/UI/Dialog';
import Input from '@/components/UI/Input';
import PasswordInput from '@/components/UI/PasswordInput';
import { login } from '@/routes';
import password from '@/routes/password';

/** Log in without leaving checkout; comes back to the same page afterwards. */
export default function LoginDialog() {
    const form = useForm({ email: '', password: '', remember: true, redirect: window.location.pathname });

    return (
        <Dialog
            title="Inloggen"
            description="Log in om je opgeslagen adressen te gebruiken. Je mandje blijft bewaard."
            size="sm"
            trigger={
                <Button variant="link" size="sm">
                    Heb je een account? Inloggen
                </Button>
            }
        >
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(login.url(), { preserveScroll: true });
                }}
            >
                <Input label="E-mailadres" type="email" autoComplete="email" required value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} error={form.errors.email} />
                <PasswordInput label="Wachtwoord" autoComplete="current-password" required value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} error={form.errors.password} />
                <div className="flex items-center justify-between gap-3">
                    <a href={password.request.url()} className="text-body text-primary hover:underline">
                        Wachtwoord vergeten?
                    </a>
                    <Button type="submit" loading={form.processing}>
                        Inloggen
                    </Button>
                </div>
            </form>
        </Dialog>
    );
}
