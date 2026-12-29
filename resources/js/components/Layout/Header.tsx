import { Link, usePage } from '@inertiajs/react';
import { UserIcon } from '@phosphor-icons/react/dist/csr/User';

import Container from '@/components/Container';
import HeaderSearch from '@/components/Navigation/HeaderSearch';
import MainNav from '@/components/Navigation/MainNav';
import MobileMenu from '@/components/Navigation/MobileMenu';
import { buttonClasses } from '@/components/UI/Button';
import { cn } from '@/lib/cn';
import { account, login } from '@/routes';

import CartButton from './CartButton';
import Logo from './Logo';
import TopBar, { ShopPromise } from './TopBar';

/** Top bar, then the sticky site header: logo, search, account and cart, with the blue navigation bar below. */
export default function Header({ onOpenCart }: { onOpenCart: () => void }) {
    const { auth } = usePage().props;

    return (
        <>
            <TopBar />
            <header className="sticky top-0 z-40 bg-surface max-md:border-b max-md:border-line">
                <Container className="flex flex-wrap items-center gap-x-2 gap-y-1 py-1.5 sm:gap-x-4 md:h-16 md:flex-nowrap md:py-0">
                    <MobileMenu />
                    <Logo className="mr-auto md:mr-0" />
                    {/* Phones: the search gets its own full-width row under the logo. */}
                    <div className="order-last flex w-full pb-1 md:order-none md:w-auto md:flex-1 md:justify-center md:pb-0">
                        <HeaderSearch />
                    </div>
                    <div className="flex items-center gap-1">
                        <Link
                            href={auth.user ? account() : login()}
                            aria-label={auth.user ? 'Mijn account' : 'Inloggen'}
                            className={cn(buttonClasses({ variant: 'quiet', size: 'lg' }), 'px-2.5 sm:px-3')}
                        >
                            <UserIcon size={22} aria-hidden="true" />
                            <span className="hidden lg:inline">{auth.user ? 'Account' : 'Inloggen'}</span>
                        </Link>
                        <CartButton onOpen={onOpenCart} />
                    </div>
                </Container>
                <div className="hidden bg-primary md:block">
                    <Container className="flex items-center justify-between gap-6">
                        <MainNav />
                        <ShopPromise className="hidden text-body text-white lg:flex">Per stuk bestellen, echte voorraad</ShopPromise>
                    </Container>
                </div>
            </header>
        </>
    );
}
