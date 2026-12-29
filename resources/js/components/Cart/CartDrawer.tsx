import { Link } from '@inertiajs/react';

import Button from '@/components/UI/Button';
import Drawer from '@/components/UI/Drawer';
import EmptyState from '@/components/UI/EmptyState';
import { formatEuros } from '@/lib/format';
import cart from '@/routes/cart';
import checkout from '@/routes/checkout';

import CartLines from './CartLines';
import ShippingMeter from './ShippingMeter';
import { CartFilterBar, useCartUi } from './';

/** Right-hand cart drawer. Selecting and clearing lines happens on the cart page. */
export default function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const ui = useCartUi();
    const close = () => onOpenChange(false);
    const empty = ui.items.length === 0;

    return (
        <Drawer
            open={open}
            onOpenChange={onOpenChange}
            side="right"
            title="Je mandje"
            bodyClassName="px-5"
            footer={
                !empty && (
                    <div className="px-1 pb-1">
                        <p className="flex items-baseline justify-between text-h3 text-ink">
                            Subtotaal
                            <span className="tabular-nums">{formatEuros(ui.total)}</span>
                        </p>
                        <p className="mt-0.5 text-body text-text">Verzendkosten zie je bij het afrekenen.</p>
                        <Button as="link" href={checkout.show().url} size="lg" onClick={close} className="mt-4 w-full">
                            Bestellen
                        </Button>
                        <Link href={cart.show().url} onClick={close} className="mt-3 block text-center text-body font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
                            Naar mandje
                        </Link>
                    </div>
                )
            }
        >
            {empty ? (
                <div className="flex h-full items-center py-8">
                    <EmptyState
                        mascot="ruimte"
                        title="Je mandje is nog leeg"
                        text="Zoek op onderdeelnummer, naam of kleur en bestel per stuk."
                        className="border-none"
                        action={<Button onClick={close}>Verder winkelen</Button>}
                    />
                </div>
            ) : (
                <div className="flex flex-col gap-3 py-4">
                    <p className="text-body text-text">
                        {ui.items.length} {ui.items.length === 1 ? 'onderdeel' : 'verschillende onderdelen'}, {ui.pieces} {ui.pieces === 1 ? 'stuk' : 'stuks'}
                    </p>
                    <ShippingMeter subtotalEuros={ui.total} />
                    {ui.items.length > 8 && <CartFilterBar ui={ui} />}
                    <CartLines ui={ui} compact />
                </div>
            )}
        </Drawer>
    );
}
