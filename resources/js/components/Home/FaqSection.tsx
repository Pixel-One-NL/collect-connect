import { usePage } from '@inertiajs/react';
import { ArrowUUpLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { StackIcon } from '@phosphor-icons/react/dist/csr/Stack';
import { TruckIcon } from '@phosphor-icons/react/dist/csr/Truck';

import Container from '@/components/Container';
import FaqList from '@/components/Content/FaqList';
import IconTile from '@/components/UI/IconTile';
import { TextLink } from '@/components/UI/SectionHeading';
import { formatCents } from '@/lib/format';
import { contact } from '@/routes';

import type { HomeFaq } from './types';

/** How ordering works, next to the featured FAQs (managed in Filament). */
export default function FaqSection({ faqs }: { faqs: HomeFaq[] }) {
    const { shop } = usePage().props;

    const shipping = [
        shop.sameDayCutoff ? `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden.` : 'Naar Nederland en België.',
        shop.freeShippingFrom ? `Gratis vanaf ${formatCents(shop.freeShippingFrom)}.` : null,
    ]
        .filter(Boolean)
        .join(' ');

    const facts = [
        { icon: <CubeIcon size={28} />, title: 'Per stuk bestellen', text: 'Eén steentje of duizend: je kiest zelf het aantal per kleur.' },
        { icon: <StackIcon size={28} />, title: 'Echte voorraad', text: 'Bij elk onderdeel zie je hoeveel stuks er nu klaarliggen.' },
        { icon: <TruckIcon size={28} />, title: 'Verzending', text: shipping },
        { icon: <ArrowUUpLeftIcon size={28} />, title: shop.returnDays ? `Retour binnen ${shop.returnDays} dagen` : 'Retourneren', text: 'Klopt er iets niet? Je stuurt het eenvoudig terug.' },
    ];

    return (
        <Container className="grid items-start gap-x-20 gap-y-12 py-12 lg:grid-cols-[2fr_3fr] lg:py-16">
            <section aria-labelledby="usp-title">
                <h2 id="usp-title" className="text-h2 text-ink">
                    Zo bestel je bij {shop.name}
                </h2>
                <dl className="mt-4 flex flex-col gap-5 text-body-lg">
                    {facts.map((fact) => (
                        <div key={fact.title} className="grid grid-cols-[auto_1fr] gap-x-4">
                            <dt className="contents font-semibold text-ink">
                                <IconTile className="row-span-2">{fact.icon}</IconTile>
                                {fact.title}
                            </dt>
                            <dd className="col-start-2 text-text">{fact.text}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            {faqs.length > 0 && (
                <section aria-labelledby="faq-title">
                    <h2 id="faq-title" className="mb-4 text-h2 text-ink">
                        Veelgestelde vragen
                    </h2>
                    <FaqList faqs={faqs} />
                    <p className="mt-4 text-body-lg text-text">
                        Staat je vraag er niet bij? <TextLink href={contact.url()} className="text-body-lg!">Neem contact op</TextLink>
                    </p>
                </section>
            )}
        </Container>
    );
}
