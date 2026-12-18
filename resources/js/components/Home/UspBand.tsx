import { usePage } from '@inertiajs/react';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import { PaymentBadges } from '@/components/Layout/Footer';
import { formatCents } from '@/lib/format';

/** Dark band: how ordering works, plus the payment methods. */
export default function UspBand() {
    const { shop } = usePage().props;

    const shipping = [
        shop.sameDayCutoff ? `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden.` : 'Naar Nederland en België.',
        shop.freeShippingFrom ? `Gratis vanaf ${formatCents(shop.freeShippingFrom)}.` : null,
    ]
        .filter(Boolean)
        .join(' ');

    const usps: { icon: ReactNode; title: string; text: string }[] = [
        { icon: <CubeIcon size={28} aria-hidden="true" />, title: 'Per stuk bestellen', text: 'Eén steentje of duizend: je kiest zelf het aantal per kleur.' },
        { icon: <CheckIcon size={28} aria-hidden="true" />, title: 'Echte voorraad', text: 'Bij elk onderdeel zie je hoeveel stuks er nu klaarliggen.' },
        { icon: <TruckIcon size={28} aria-hidden="true" />, title: 'Verzending', text: shipping },
        {
            icon: <ArrowUUpLeftIcon size={28} aria-hidden="true" />,
            title: shop.returnDays ? `Retour binnen ${shop.returnDays} dagen` : 'Retourneren',
            text: 'Klopt er iets niet? Je stuurt het eenvoudig terug.',
        },
    ];

    return (
        <section id="hoe-werkt-het" aria-labelledby="usp-title" className="scroll-mt-24 bg-ink py-14 text-white">
            <Container>
                <h2 id="usp-title" className="mb-6 text-h2 text-white">
                    Zo bestel je bij {shop.name}
                </h2>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
                    {usps.map((usp) => (
                        <li key={usp.title} className="rounded-xl bg-ink-raised p-6">
                            <span className="flex text-accent">{usp.icon}</span>
                            <h3 className="mt-2.5 text-h3 text-white">{usp.title}</h3>
                            <p className="mt-1 text-body text-on-dark-muted">{usp.text}</p>
                        </li>
                    ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-2.5 text-body text-on-dark-muted">
                    Veilig betalen met
                    <PaymentBadges onDark />
                </div>
            </Container>
        </section>
    );
}
