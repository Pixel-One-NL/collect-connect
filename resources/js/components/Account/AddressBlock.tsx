import { countryName } from '@/lib/format';
import type { Address } from '@/types';

/** Postal address lines. */
export default function AddressBlock({ address }: { address: Address }) {
    return (
        <address className="text-body not-italic text-text">
            <span className="font-semibold text-ink">{address.name}</span>
            {address.company && <span className="block">{address.company}</span>}
            <span className="block">{[address.line1, address.house_number, address.house_addition].filter(Boolean).join(' ')}</span>
            {address.line2 && <span className="block">{address.line2}</span>}
            <span className="block">
                {address.postal_code} {address.city}
            </span>
            <span className="block">{countryName(address.country_code)}</span>
        </address>
    );
}
