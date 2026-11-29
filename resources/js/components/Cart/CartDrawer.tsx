import Button from '@/components/UI/Button';
import Drawer from '@/components/UI/Drawer';
import EmptyState from '@/components/UI/EmptyState';
import { formatEuros } from '@/lib/format';
import cart from '@/routes/cart';
import checkout from '@/routes/checkout';

import CartLines from './CartLines';
import ShippingMeter from './ShippingMeter';
import { CartActions, CartFilterBar, useCartUi } from './';

/** Right-hand cart drawer with the same tools as the cart page. */
export default function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const ui = useCartUi();
    const close = () => onOpenChange(false);
    const empty = ui.items.length === 0;

    return (
        <Drawer
            open={open}
            onOpenChange={onOpenChange}
            side="right"
            title={
                <span className="flex items-baseline gap-2">
                    Mandje
                    {!empty && (
                        <span className="text-body font-medium text-muted">
                            {ui.items.length} {ui.items.length === 1 ? 'onderdeel' : 'onderdelen'} · {ui.pieces} stuks
                        </span>
                    )}
                </span>
            }
            headerActions={!empty && <CartActions ui={ui} />}
            bodyClassName="px-4"
            footer={
                !empty && (
                    <div className="flex flex-col gap-3">
                        <div className="flex items-baseline justify-between text-body">
                            <span className="text-text">Subtotaal</span>
                            <span className="text-h4 tabular-nums text-ink">{formatEuros(ui.total)}</span>
                        </div>
                        <p className="text-caption text-muted">Verzendkosten zie je bij het afrekenen.</p>
                        <div className="grid grid-cols-2 gap-2">
                            <Button as="link" href={cart.show().url} variant="secondary" size="lg" onClick={close}>
                                Naar mandje
                            </Button>
                            <Button as="link" href={checkout.show().url} size="lg" onClick={close}>
                                Bestellen
                            </Button>
                        </div>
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
                <div className="flex flex-col gap-3 py-3">
                    <ShippingMeter subtotalEuros={ui.total} />
                    {ui.items.length > 4 && <CartFilterBar ui={ui} />}
                    <CartLines ui={ui} compact />
                </div>
            )}
        </Drawer>
    );
}
