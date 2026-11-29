import { Link, usePage } from '@inertiajs/react';
import { ClockIcon } from '@phosphor-icons/react/dist/csr/Clock';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { LockSimpleIcon } from '@phosphor-icons/react/dist/csr/LockSimple';
import { PhoneIcon } from '@phosphor-icons/react/dist/csr/Phone';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import Accordion from '@/components/UI/Accordion';
import { StudDivider } from '@/components/UI/Primitives';
import { contact } from '@/routes';
import blog from '@/routes/blog';
import catalog from '@/routes/catalog';
import colors from '@/routes/colors';
import pages from '@/routes/pages';
import support from '@/routes/support';
import sets from '@/routes/sets';

import Logo from './Logo';

type FooterLink = { label: string; href: string };

function useColumns(): { title: string; links: FooterLink[] }[] {
    return [
        {
            title: 'Shop',
            links: [
                { label: 'Onderdelen', href: catalog.parts().url },
                { label: 'Minifiguren', href: catalog.minifigs().url },
                { label: 'Sets', href: sets.index().url },
                { label: 'Kleuren', href: colors.index().url },
                { label: 'Nieuw binnen', href: catalog.new().url },
                { label: 'Blog', href: blog.index().url },
            ],
        },
        {
            title: 'Service',
            links: [
                { label: 'Klantenservice', href: support.index().url },
                { label: 'Verzending', href: pages.show('verzending').url },
                { label: 'Retourneren', href: pages.show('retourneren').url },
                { label: 'Contact', href: contact().url },
            ],
        },
        {
            title: 'Over ons',
            links: [
                { label: 'Ons verhaal', href: pages.show('over-ons').url },
                { label: 'Algemene voorwaarden', href: pages.show('algemene-voorwaarden').url },
                { label: 'Privacy', href: pages.show('privacy').url },
            ],
        },
    ];
}

/** Badges for the configured payment methods. */
export function PaymentBadges({ onDark = false }: { onDark?: boolean }) {
    const { shop } = usePage().props;

    return (
        <ul className="flex flex-wrap items-center gap-1.5" aria-label="Betaalmethoden">
            {shop.paymentBadges.map((badge) => (
                <li
                    key={badge}
                    className={
                        onDark
                            ? 'rounded-sm bg-ink-raised px-2 py-0.5 text-caption font-semibold text-white'
                            : 'rounded-sm border border-line bg-surface px-2 py-0.5 text-caption font-semibold text-ink'
                    }
                >
                    {badge}
                </li>
            ))}
        </ul>
    );
}

function ContactLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <li className="flex items-center gap-2">
            <span className="flex text-accent" aria-hidden="true">
                {icon}
            </span>
            {children}
        </li>
    );
}

/** Site footer: about + contact, three link columns (accordions on mobile), payment and legal bar. */
export default function Footer() {
    const { shop } = usePage().props;
    const columns = useColumns();
    const legal = [shop.contact.address, shop.company.coc_number ? `KvK ${shop.company.coc_number}` : null, shop.company.vat_number ? `btw ${shop.company.vat_number}` : null]
        .filter(Boolean)
        .join(' · ');

    return (
        <footer className="mt-16 bg-ink text-on-dark-muted">
            <StudDivider tone="ink" className="-mt-3" />
            <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
                <div className="flex flex-col gap-4">
                    <div className="w-fit rounded-md bg-white p-2">
                        <Logo size="lg" />
                    </div>
                    <p className="max-w-xs text-body">Losse LEGO® onderdelen per stuk, met echte voorraad en snelle verzending.</p>
                    <ul className="flex flex-col gap-2 text-body">
                        {shop.contact.email && (
                            <ContactLine icon={<EnvelopeSimpleIcon size={16} />}>
                                <a href={`mailto:${shop.contact.email}`} className="hover:text-white">
                                    {shop.contact.email}
                                </a>
                            </ContactLine>
                        )}
                        {shop.contact.phone && (
                            <ContactLine icon={<PhoneIcon size={16} />}>
                                <a href={`tel:${shop.contact.phone.replace(/\s/g, '')}`} className="hover:text-white">
                                    {shop.contact.phone}
                                </a>
                            </ContactLine>
                        )}
                        {shop.contact.opening_hours && <ContactLine icon={<ClockIcon size={16} />}>{shop.contact.opening_hours}</ContactLine>}
                    </ul>
                </div>

                {/* Desktop columns */}
                {columns.map((column) => (
                    <nav key={column.title} aria-label={column.title} className="hidden md:block">
                        <h2 className="mb-3 text-h4 text-white">{column.title}</h2>
                        <ul className="flex flex-col gap-2 text-body">
                            {column.links.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.href} className="transition-colors duration-(--duration-fast) hover:text-white">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                ))}

                {/* Mobile accordions */}
                <div className="md:hidden [&_button]:text-white [&_div]:border-ink-raised">
                    <Accordion
                        look="plain"
                        headingLevel="h2"
                        items={columns.map((column) => ({
                            value: column.title,
                            title: column.title,
                            content: (
                                <ul className="flex flex-col gap-2">
                                    {column.links.map((link) => (
                                        <li key={link.label}>
                                            <Link href={link.href} className="text-on-dark-muted hover:text-white">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ),
                        }))}
                    />
                </div>
            </Container>

            <div className="border-t border-ink-raised">
                <Container className="flex flex-col gap-3 py-5 text-caption sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <LockSimpleIcon size={14} className="text-accent" aria-hidden="true" />
                        <span>Veilig betalen met</span>
                        <PaymentBadges onDark />
                    </div>
                    <p>
                        © {new Date().getFullYear()} {shop.name}
                        {legal && ` · ${legal}`}
                    </p>
                </Container>
                <Container className="pb-6 text-caption text-on-dark-muted/80">
                    LEGO® is een handelsmerk van de LEGO Group, die deze website niet sponsort of goedkeurt.
                </Container>
            </div>
        </footer>
    );
}
