import { usePage } from '@inertiajs/react';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
import { LightningIcon } from '@phosphor-icons/react/dist/csr/Lightning';
import { SealCheckIcon } from '@phosphor-icons/react/dist/csr/SealCheck';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import { PaymentBadges } from '@/components/Layout/Footer';
import IconTile from '@/components/UI/IconTile';
import { formatCents } from '@/lib/format';

/** Dark band with shop promises and payment methods. */
export default function UspBand() {
    const { shop } = usePage().props;

    const usps: { icon: ReactNode; title: string; text: string }[] = [
        { icon: <SealCheckIcon size={22} aria-hidden="true" />, title: '100% origineel', text: 'Alleen echte, nieuwe LEGO® onderdelen.' },
        shop.sameDayCutoff
            ? { icon: <LightningIcon size={22} aria-hidden="true" />, title: 'Snel verzonden', text: `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden.` }
            : { icon: <LightningIcon size={22} aria-hidden="true" />, title: 'Snel verzonden', text: 'We pakken je bestelling snel in.' },
        shop.freeShippingFrom
            ? { icon: <TruckIcon size={22} aria-hidden="true" />, title: 'Gratis verzending', text: `Vanaf ${formatCents(shop.freeShippingFrom)} in NL en BE.` }
            : { icon: <TruckIcon size={22} aria-hidden="true" />, title: 'Verzending', text: 'Naar Nederland en België.' },
        shop.returnDays
            ? { icon: <ArrowUUpLeftIcon size={22} aria-hidden="true" />, title: `${shop.returnDays} dagen retour`, text: 'Niet goed? Stuur het terug.' }
            : { icon: <ArrowUUpLeftIcon size={22} aria-hidden="true" />, title: 'Retourneren', text: 'Niet goed? Stuur het terug.' },
    ];

    return (
        <section aria-label="Waarom Collect2Connect" className="bg-ink py-12 text-white">
            <Container className="flex flex-col gap-8">
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {usps.map((usp) => (
                        <li key={usp.title} className="flex items-start gap-3">
                            <IconTile tone="dark">{usp.icon}</IconTile>
                            <div>
                                <p className="text-h4 text-white">{usp.title}</p>
                                <p className="text-body text-on-dark-muted">{usp.text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <PaymentBadges onDark />
            </Container>
        </section>
    );
}
