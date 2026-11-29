import cart from '@/routes/cart';
import checkout from '@/routes/checkout';

/** Steps shown in the cart / checkout progress nav. */
export const CHECKOUT_STEPS = [{ label: 'Mandje', href: cart.show().url }, { label: 'Gegevens', href: checkout.show().url }, { label: 'Verzending' }, { label: 'Betalen' }];
