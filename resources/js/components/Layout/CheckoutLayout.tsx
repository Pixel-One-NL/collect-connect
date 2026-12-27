import { Link, usePage } from '@inertiajs/react';
import { LockSimpleIcon } from '@phosphor-icons/react/dist/csr/LockSimple';
import { PhoneIcon } from '@phosphor-icons/react/dist/csr/Phone';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import { SkipLink } from '@/components/UI/Primitives';
import Toaster from '@/components/UI/Toaster';
import { TooltipProvider } from '@/components/UI/Tooltip';
import { contact } from '@/routes';
import pages from '@/routes/pages';

import { WithdrawalLink } from './Footer';
import Logo from './Logo';

/** Distraction-free shell for checkout and order confirmation. */
export default function CheckoutLayout({ children }: { children: ReactNode }) {
    const { shop } = usePage().props;

    return (
        <Toaster>
            <TooltipProvider delay={400}>
                <SkipLink />
                <div className="flex min-h-screen flex-col bg-surface-soft">
                    <header className="border-b border-line bg-surface">
                        <Container className="flex h-16 items-center justify-between gap-4">
                            <Logo />
                            <span className="inline-flex items-center gap-1.5 text-body font-semibold text-success">
                                <LockSimpleIcon size={16} weight="bold" aria-hidden="true" />
                                Veilig afrekenen
                            </span>
                            {shop.contact.phone ? (
                                <a href={`tel:${shop.contact.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 text-body text-text hover:text-primary">
                                    <PhoneIcon size={16} aria-hidden="true" />
                                    <span className="hidden sm:inline">Hulp nodig? {shop.contact.phone}</span>
                                </a>
                            ) : (
                                <Link href={contact()} className="text-body text-text hover:text-primary">
                                    Hulp nodig?
                                </Link>
                            )}
                        </Container>
                    </header>
                    <main id="main" tabIndex={-1} className="flex-1 animate-fade-in outline-none">
                        {children}
                    </main>
                    <footer className="border-t border-line bg-surface py-6 text-caption text-muted">
                        <Container className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                            <span>
                                © {new Date().getFullYear()} {shop.name}
                                {shop.company.coc_number && ` · KvK ${shop.company.coc_number}`}
                            </span>
                            <span className="flex flex-wrap gap-x-4 gap-y-2">
                                <Link href={pages.show('algemene-voorwaarden')} className="hover:text-primary">
                                    Algemene voorwaarden
                                </Link>
                                <Link href={pages.show('privacy')} className="hover:text-primary">
                                    Privacy
                                </Link>
                                <Link href={pages.show('cookies')} className="hover:text-primary">
                                    Cookies
                                </Link>
                                <Link href={contact()} className="hover:text-primary">
                                    Klantenservice
                                </Link>
                                <WithdrawalLink />
                            </span>
                        </Container>
                    </footer>
                </div>
            </TooltipProvider>
        </Toaster>
    );
}
