import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AccountLayout from '@/components/Account/AccountLayout';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Input from '@/components/UI/Input';
import PasswordInput from '@/components/UI/PasswordInput';
import Switch from '@/components/UI/Switch';
import accountRoutes from '@/routes/account';

type Preferences = { newsletter: boolean; restock_mail: boolean };

type Props = {
    profile: { name: string; email: string };
    preferences: Preferences;
    pendingStockNotifications: number;
};

/** Mail preferences that save as soon as a switch changes; reverts when saving fails. */
function PreferenceSwitches({ initial, pending }: { initial: Preferences; pending: number }) {
    const [preferences, setPreferences] = useState(initial);

    const save = (key: keyof Preferences, value: boolean) => {
        const previous = preferences;
        setPreferences({ ...preferences, [key]: value });
        router.patch(accountRoutes.preferences.update.url(), { [key]: value }, { preserveScroll: true, preserveState: true, onError: () => setPreferences(previous) });
    };

    return (
        <div className="flex flex-col divide-y divide-line">
            <Switch
                label="Nieuwsbrief"
                description="Nieuwe onderdelen, aanbiedingen en bouwtips. Hooguit één keer per maand."
                checked={preferences.newsletter}
                onCheckedChange={(value) => save('newsletter', value)}
                className="py-3 first:pt-0"
            />
            <Switch
                label="Weer op voorraad"
                description={
                    pending > 0
                        ? `Mail mij als een onderdeel waarvoor ik me aanmeldde weer leverbaar is. Je wacht nu op ${pending} ${pending === 1 ? 'onderdeel' : 'onderdelen'}.`
                        : 'Mail mij als een onderdeel waarvoor ik me aanmeldde weer leverbaar is.'
                }
                checked={preferences.restock_mail}
                onCheckedChange={(value) => save('restock_mail', value)}
                className="py-3 last:pb-0"
            />
        </div>
    );
}

export default function Profile({ profile, preferences, pendingStockNotifications }: Props) {
    const details = useForm(profile);
    const password = useForm({ current_password: '', password: '', password_confirmation: '' });

    return (
        <AccountLayout title="Gegevens en voorkeuren" breadcrumbs={[{ label: 'Gegevens en voorkeuren' }]}>
            <div className="grid gap-6 xl:grid-cols-2">
                <Card padded as="section" aria-labelledby="details-title" className="flex flex-col gap-4">
                    <h2 id="details-title" className="text-h3 text-ink">
                        Accountgegevens
                    </h2>
                    <form
                        className="flex flex-col gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            details.patch(accountRoutes.profile.update.url(), { preserveScroll: true });
                        }}
                    >
                        <Input label="Naam" name="name" autoComplete="name" value={details.data.name} onChange={(event) => details.setData('name', event.target.value)} error={details.errors.name} required />
                        <Input
                            label="E-mailadres"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={details.data.email}
                            onChange={(event) => details.setData('email', event.target.value)}
                            error={details.errors.email}
                            required
                        />
                        <Button type="submit" loading={details.processing} className="self-start">
                            Gegevens opslaan
                        </Button>
                    </form>
                </Card>

                <Card padded as="section" aria-labelledby="password-title" className="flex flex-col gap-4">
                    <h2 id="password-title" className="text-h3 text-ink">
                        Wachtwoord wijzigen
                    </h2>
                    <form
                        className="flex flex-col gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            password.put(accountRoutes.password.update.url(), { preserveScroll: true, onSuccess: () => password.reset() });
                        }}
                    >
                        <PasswordInput
                            label="Huidig wachtwoord"
                            name="current_password"
                            autoComplete="current-password"
                            value={password.data.current_password}
                            onChange={(event) => password.setData('current_password', event.target.value)}
                            error={password.errors.current_password}
                            required
                        />
                        <PasswordInput
                            label="Nieuw wachtwoord"
                            name="password"
                            autoComplete="new-password"
                            value={password.data.password}
                            onChange={(event) => password.setData('password', event.target.value)}
                            error={password.errors.password}
                            required
                        />
                        <PasswordInput
                            label="Herhaal nieuw wachtwoord"
                            name="password_confirmation"
                            autoComplete="new-password"
                            value={password.data.password_confirmation}
                            onChange={(event) => password.setData('password_confirmation', event.target.value)}
                            error={password.errors.password_confirmation}
                            required
                        />
                        <Button type="submit" loading={password.processing} className="self-start">
                            Wachtwoord wijzigen
                        </Button>
                    </form>
                </Card>
            </div>

            <Card padded as="section" aria-labelledby="preferences-title" className="flex flex-col gap-4">
                <div>
                    <h2 id="preferences-title" className="text-h3 text-ink">
                        Mailvoorkeuren
                    </h2>
                    <p className="mt-1 text-body text-muted">Wijzigingen worden direct opgeslagen.</p>
                </div>
                <PreferenceSwitches initial={preferences} pending={pendingStockNotifications} />
            </Card>
        </AccountLayout>
    );
}
