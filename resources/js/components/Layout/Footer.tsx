import { Link, usePage } from '@inertiajs/react';
import { ClockIcon } from '@phosphor-icons/react/dist/csr/Clock';
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { MapPinIcon } from '@phosphor-icons/react/dist/csr/MapPin';
import { PhoneIcon } from '@phosphor-icons/react/dist/csr/Phone';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import { NewsletterForm } from '@/components/Home/NewsletterForm';
import Accordion from '@/components/UI/Accordion';
import { StudDivider } from '@/components/UI/Primitives';
import { account, contact, login } from '@/routes';
import blog from '@/routes/blog';
import catalog from '@/routes/catalog';
import colors from '@/routes/colors';
import pages from '@/routes/pages';
import sets from '@/routes/sets';
import support from '@/routes/support';
import withdrawal from '@/routes/withdrawal';

import Logo from './Logo';

type FooterColumn = { title: string; content: ReactNode };

const linkClasses = 'text-text transition-colors duration-(--duration-fast) hover:text-primary hover:underline';

function LinkList({ links }: { links: { label: string; href: string }[] }) {
    return (
        <ul className="flex flex-col gap-2.5 text-body">
            {links.map((link) => (
                <li key={link.label}>
                    <Link href={link.href} className={linkClasses}>
                        {link.label}
                    </Link>
                </li>
            ))}
        </ul>
    );
}

function ContactLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <li className="flex gap-2.5">
            <span className="mt-0.5 flex text-primary" aria-hidden="true">
                {icon}
            </span>
            {children}
        </li>
    );
}

/** Link columns plus the contact details that are configured. */
function useColumns(): FooterColumn[] {
    const { shop, auth } = usePage().props;
    const { email, phone, opening_hours: openingHours, address } = shop.contact;

    const columns: FooterColumn[] = [
        {
            title: 'Shop',
            content: (
                <LinkList
                    links={[
                        { label: 'Onderdelen', href: catalog.parts().url },
                        { label: 'Shop op kleur', href: colors.index().url },
                        { label: 'Set compleet maken', href: sets.index().url },
                        { label: 'Minifiguren', href: catalog.minifigs().url },
                        { label: 'Nieuw binnen', href: catalog.new().url },
                    ]}
                />
            ),
        },
        {
            title: 'Klantenservice',
            content: (
                <LinkList
                    links={[
                        { label: 'Mijn account', href: auth.user ? account().url : login().url },
                        { label: 'Bestelstatus', href: `${support.index().url}#bestelling-volgen` },
                        { label: 'Verzending', href: pages.show('verzending').url },
                        { label: 'Retourneren & herroepen', href: pages.show('retourneren').url },
                        { label: 'Veelgestelde vragen', href: support.index().url },
                    ]}
                />
            ),
        },
        {
            title: 'Over ons',
            content: (
                <LinkList
                    links={[
                        { label: `Over ${shop.name}`, href: pages.show('over-ons').url },
                        { label: 'Nieuws & blog', href: blog.index().url },
                        { label: 'Contact', href: contact().url },
                    ]}
                />
            ),
        },
    ];

    if (email || phone || openingHours || address) {
        columns.push({
            title: 'Contact',
            content: (
                <ul className="flex flex-col gap-2.5 text-body text-text">
                    {email && (
                        <ContactLine icon={<EnvelopeSimpleIcon size={16} />}>
                            <a href={`mailto:${email}`} className={linkClasses}>
                                {email}
                            </a>
                        </ContactLine>
                    )}
                    {phone && (
                        <ContactLine icon={<PhoneIcon size={16} />}>
                            <a href={`tel:${phone.replace(/\s/g, '')}`} className={linkClasses}>
                                {phone}
                            </a>
                        </ContactLine>
                    )}
                    {openingHours && <ContactLine icon={<ClockIcon size={16} />}>{openingHours}</ContactLine>}
                    {address && <ContactLine icon={<MapPinIcon size={16} />}>{address}</ContactLine>}
                </ul>
            ),
        });
    }

    return columns;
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
                            ? 'flex h-7 items-center rounded-md bg-white px-2.5 text-caption font-semibold text-ink'
                            : 'flex h-7 items-center rounded-md border border-tint-line bg-surface px-2.5 text-caption font-semibold text-ink'
                    }
                >
                    {badge}
                </li>
            ))}
        </ul>
    );
}

/** Statutory withdrawal function: visible on every page, checkout included. */
export function WithdrawalLink() {
    return (
        <Link href={withdrawal.create().url} className="font-semibold text-ink underline underline-offset-2 hover:text-primary">
            Hier de overeenkomst ontbinden
        </Link>
    );
}

/** Blue sign-up card that opens the footer on every page. */
function NewsletterCard() {
    return (
        <section aria-labelledby="newsletter-title" className="flex flex-col gap-x-12 gap-y-6 rounded-xl bg-primary p-6 text-white sm:p-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
                <p className="eyebrow mb-2 text-on-primary-muted">Nieuwsbrief</p>
                <h2 id="newsletter-title" className="text-h2 text-white">
                    Als eerste nieuwe voorraad zien?
                </h2>
                <p className="mt-2 text-body-lg text-on-primary-muted">Nieuwe onderdelen, zeldzame minifiguren en acties, hooguit één keer per maand in je inbox.</p>
            </div>
            <div className="min-w-0 flex-1">
                <NewsletterForm source="footer" onPrimary />
            </div>
        </section>
    );
}

/** Site footer: newsletter card, about + link columns (accordions on phones), payment and legal bar. */
export default function Footer() {
    const { shop } = usePage().props;
    const columns = useColumns();
    const company = [shop.company.coc_number ? `KvK ${shop.company.coc_number}` : null, shop.company.vat_number ? `btw ${shop.company.vat_number}` : null].filter(Boolean).join(' · ');

    return (
        <footer className="mt-16 bg-tint">
            <StudDivider tone="tint" className="-mt-3" />
            <Container className="pt-10 sm:pt-14">
                <NewsletterCard />

                <div className="grid gap-x-8 gap-y-6 py-10 md:grid-cols-2 md:gap-y-10 md:py-14 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
                    <div className="flex flex-col items-start gap-4">
                        <Logo size="lg" />
                        <p className="max-w-xs text-body text-text">
                            Losse LEGO® onderdelen en minifiguren, per stuk te bestellen. Voor bouwers, verzamelaars en iedereen die een steentje mist.
                        </p>
                    </div>

                    {/* Desktop columns */}
                    {columns.map((column) => (
                        <nav key={column.title} aria-label={column.title} className="hidden md:block">
                            <h2 className="mb-3.5 text-body font-bold text-ink">{column.title}</h2>
                            {column.content}
                        </nav>
                    ))}

                    {/* Mobile accordions */}
                    <div className="md:hidden [&>div>div]:border-tint-line">
                        <Accordion look="line" headingLevel="h2" className="border-tint-line" items={columns.map((column) => ({ value: column.title, title: column.title, content: column.content }))} />
                    </div>
                </div>

                <div className="flex flex-col gap-x-6 gap-y-3 border-t border-tint-line py-5 text-caption text-text md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span>Veilig betalen met</span>
                        <PaymentBadges />
                    </div>
                    <nav aria-label="Juridisch" className="flex flex-wrap items-center gap-x-5 gap-y-2">
                        <Link href={pages.show('algemene-voorwaarden').url} className={linkClasses}>
                            Algemene voorwaarden
                        </Link>
                        <Link href={pages.show('privacy').url} className={linkClasses}>
                            Privacyverklaring
                        </Link>
                        <Link href={pages.show('cookies').url} className={linkClasses}>
                            Cookies
                        </Link>
                        <WithdrawalLink />
                        {company && <span>{company}</span>}
                    </nav>
                </div>
                <p className="border-t border-tint-line pt-4 pb-8 text-caption text-muted">
                    © {new Date().getFullYear()} {shop.name}. LEGO® is een handelsmerk van de LEGO Group, die deze website niet sponsort of goedkeurt.
                </p>
            </Container>
        </footer>
    );
}
