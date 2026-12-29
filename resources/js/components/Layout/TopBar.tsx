import { Link, usePage } from '@inertiajs/react';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';

import Container from '@/components/Container';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';
import { contact } from '@/routes';

/** One promise with a checkmark, for the blue bars. */
export function ShopPromise({ children, className }: { children: string; className?: string }) {
    return (
        <span className={cn('items-center gap-1.5 whitespace-nowrap', className)}>
            <CheckIcon size={14} weight="bold" className="shrink-0" aria-hidden="true" />
            {children}
        </span>
    );
}

/** Thin bar above the header with delivery and returns. The main promise is in the navigation bar, or here on phones. */
export default function TopBar() {
    const { shop } = usePage().props;
    const promises = [
        shop.sameDayCutoff ? `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden` : 'Verzending naar Nederland en België',
        shop.freeShippingFrom ? `Gratis verzending vanaf ${formatCents(shop.freeShippingFrom)}` : null,
        shop.returnDays ? `Retour binnen ${shop.returnDays} dagen` : null,
    ].filter((promise): promise is string => Boolean(promise));

    return (
        <div className="bg-primary-hover text-caption text-white">
            <Container className="flex h-8 items-center justify-between gap-6">
                <ShopPromise className="flex lg:hidden">Per stuk bestellen, echte voorraad</ShopPromise>
                <ul className="hidden items-center gap-6 lg:flex">
                    {promises.map((promise) => (
                        <li key={promise}>
                            <ShopPromise className="flex">{promise}</ShopPromise>
                        </li>
                    ))}
                </ul>
                <Link href={contact()} className="shrink-0 font-semibold underline-offset-4 hover:underline focus-visible:outline-white">
                    Contact
                </Link>
            </Container>
        </div>
    );
}
