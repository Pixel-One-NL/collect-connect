import { Head } from '@inertiajs/react';

import Container from '@/components/Container';
import CheckoutLayout from '@/components/Layout/CheckoutLayout';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import { home } from '@/routes';

type Props = { number: string; status: 'paid' | 'pending' | 'cancelled' };

const messages: Record<Props['status'], { title: string; text: string }> = {
    paid: { title: 'Je betaling is ontvangen', text: 'We sturen je de bevestiging per e-mail. Je kunt dit venster sluiten.' },
    pending: { title: 'Je betaling is nog niet bevestigd', text: 'Zodra je betaling binnen is, sturen we je een bevestiging per e-mail. Ga terug naar de browser waarin je bestelde om je bestelling te bekijken.' },
    cancelled: { title: 'Deze bestelling gaat niet door', text: 'Heb je toch betaald, dan krijg je het volledige bedrag terug.' },
};

/** Payment result for a visitor without access to the order, e.g. returning from a bank app in another browser. */
export default function PaymentStatus({ number, status }: Props) {
    const { title, text } = messages[status];

    return (
        <Container className="max-w-xl py-16">
            <Head title={title} />
            <Card padded className="flex flex-col items-start gap-4">
                <div>
                <h1 className="text-h1 text-ink">{title}</h1>
                <p className="mt-2 text-body text-text">
                    Bestelling <strong className="text-ink">{number}</strong>. {text}
                </p>
                </div>
                <Button as="link" href={home().url} variant="secondary">
                    Naar de winkel
                </Button>
            </Card>
        </Container>
    );
}

PaymentStatus.layout = (page: React.ReactNode) => <CheckoutLayout>{page}</CheckoutLayout>;
