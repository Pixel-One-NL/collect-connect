import { Link, usePage } from '@inertiajs/react';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';

import Container from '@/components/Container';
import { contact } from '@/routes';

/** Thin blue bar with the shop's promises. Only shows promises that are configured. */
export default function TopBar() {
    const { shop } = usePage().props;

    const promises = [
        'Per stuk bestellen, echte voorraad',
        shop.sameDayCutoff ? `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden` : null,
        shop.freeShippingFrom
            ? `Gratis verzending vanaf ${new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(shop.freeShippingFrom / 100)}`
            : null,
    ].filter((promise): promise is string => Boolean(promise));

    return (
        <div className="bg-primary text-caption text-white">
            <Container className="flex h-8 items-center justify-between gap-6">
                <ul className="flex min-w-0 items-center gap-6 overflow-hidden">
                    {promises.map((promise, index) => (
                        <li key={promise} className={index === 0 ? 'flex items-center gap-1.5 truncate' : 'hidden items-center gap-1.5 md:flex'}>
                            <CheckIcon size={12} weight="bold" className="shrink-0 text-accent" aria-hidden="true" />
                            {promise}
                        </li>
                    ))}
                </ul>
                <Link href={contact()} className="shrink-0 font-semibold underline-offset-4 hover:underline">
                    Contact
                </Link>
            </Container>
        </div>
    );
}
