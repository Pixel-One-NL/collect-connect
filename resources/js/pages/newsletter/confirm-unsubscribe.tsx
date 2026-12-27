import { useForm, usePage } from '@inertiajs/react';

import AuthCard from '@/components/Account/AuthCard';
import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import { home } from '@/routes';

type Props = {
    email: string;
    unsubscribed: boolean;
};

export default function ConfirmNewsletterUnsubscribe({ email, unsubscribed }: Props) {
    // The signature in the current URL also authorises the request below.
    const { url } = usePage();
    const form = useForm({});

    if (unsubscribed) {
        return (
            <AuthCard title="Je bent afgemeld">
                <div className="flex flex-col gap-4">
                    <Alert tone="success">{email} ontvangt onze nieuwsbrief niet meer.</Alert>
                    <Button as="link" href={home.url()} size="lg" className="w-full">
                        Naar de webshop
                    </Button>
                </div>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Afmelden voor de nieuwsbrief" lead={`Wil je ${email} afmelden voor onze nieuwsbrief?`}>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(url);
                }}
            >
                <Button type="submit" size="lg" loading={form.processing} className="w-full">
                    Afmelding bevestigen
                </Button>
            </form>
        </AuthCard>
    );
}
