import { useEffect, useState, type ReactNode } from 'react';

import CartDrawer from '@/components/Cart/CartDrawer';
import Toaster from '@/components/UI/Toaster';
import { TooltipProvider } from '@/components/UI/Tooltip';
import { SkipLink } from '@/components/UI/Primitives';

import Footer from './Footer';
import Header from './Header';

/** Storefront shell: header, main content, footer, cart drawer and toasts. */
export default function AppLayout({ children }: { children: ReactNode }) {
    const [cartOpen, setCartOpen] = useState(false);

    useEffect(() => {
        const open = () => setCartOpen(true);
        window.addEventListener('cart:open', open);
        return () => window.removeEventListener('cart:open', open);
    }, []);

    return (
        <Toaster>
            <TooltipProvider delay={400}>
                <SkipLink />
                <div className="flex min-h-screen flex-col bg-surface">
                    <Header onOpenCart={() => setCartOpen(true)} />
                    <main id="main" tabIndex={-1} className="flex-1 animate-fade-in outline-none">
                        {children}
                    </main>
                    <Footer />
                </div>
                <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
            </TooltipProvider>
        </Toaster>
    );
}
