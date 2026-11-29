import { Link, usePage } from '@inertiajs/react';
import { ChatCircleTextIcon } from '@phosphor-icons/react/dist/csr/ChatCircleText';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { PhoneIcon } from '@phosphor-icons/react/dist/csr/Phone';
import type { ReactNode } from 'react';

import IconTile from '@/components/UI/IconTile';
import { contact } from '@/routes';

/** Ways to reach customer service, from `config/shop.php`. */
export default function ContactOptions({ withForm = true }: { withForm?: boolean }) {
    const { shop } = usePage().props;
    const options: { icon: ReactNode; title: string; body: ReactNode }[] = [];

    if (withForm) {
        options.push({
            icon: <ChatCircleTextIcon size={22} aria-hidden="true" />,
            title: 'Contactformulier',
            body: (
                <Link href={contact.url()} className="font-semibold text-primary hover:underline">
                    Stuur ons een bericht
                </Link>
            ),
        });
    }
    if (shop.contact.email) {
        options.push({
            icon: <EnvelopeSimpleIcon size={22} aria-hidden="true" />,
            title: 'E-mail',
            body: (
                <a href={`mailto:${shop.contact.email}`} className="font-semibold text-primary hover:underline">
                    {shop.contact.email}
                </a>
            ),
        });
    }
    if (shop.contact.phone) {
        options.push({
            icon: <PhoneIcon size={22} aria-hidden="true" />,
            title: 'Telefoon',
            body: (
                <>
                    <a href={`tel:${shop.contact.phone.replace(/\s+/g, '')}`} className="font-semibold text-primary hover:underline">
                        {shop.contact.phone}
                    </a>
                    {shop.contact.opening_hours && <span className="block text-caption text-muted">{shop.contact.opening_hours}</span>}
                </>
            ),
        });
    }

    return (
        <ul className="flex flex-col gap-4">
            {options.map((option) => (
                <li key={option.title} className="flex items-start gap-3">
                    <IconTile>{option.icon}</IconTile>
                    <div className="text-body">
                        <p className="font-semibold text-ink">{option.title}</p>
                        {option.body}
                    </div>
                </li>
            ))}
        </ul>
    );
}
