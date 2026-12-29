import type { CartItem } from './models';

export * from './models';

export type NavigationItem = {
    id: string;
    label: string;
    href?: string | null;
    /** Products behind the item, for its "Alle ..." link. */
    count?: number;
    /** Colour of the group's brick; empty means neutral. */
    color?: string | null;
    children?: NavigationItem[];
};

export type ShopDetails = {
    name: string;
    contact: {
        email: string | null;
        phone: string | null;
        opening_hours: string | null;
        address: string | null;
        return_address: string | null;
    };
    company: {
        legal_name: string | null;
        coc_number: string | null;
        vat_number: string | null;
    };
    sameDayCutoff: string | null;
    /** Subtotal in cents from which shipping is free, or null. */
    freeShippingFrom: number | null;
    returnDays: number;
    paymentBadges: string[];
    popularSearches: string[];
};

export type AuthUser = {
    id: number;
    name: string;
    email: string;
};

/** Props shared with every page by App\Http\Middleware\HandleInertiaRequests. */
export type SharedProps = {
    shop: ShopDetails;
    navigation: NavigationItem[];
    auth: { user: AuthUser | null };
    flash: { status: string | null };
    /** Only on account pages. */
    accountCounts: { orders: number; addresses: number } | null;
    cart: { items: CartItem[]; total: number };
};

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = SharedProps & T;
