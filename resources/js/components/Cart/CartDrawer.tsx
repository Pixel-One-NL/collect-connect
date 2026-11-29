
import Button from '@/components/UI/Button';
import Drawer from '@/components/UI/Drawer';
import EmptyState from '@/components/UI/EmptyState';
import { useCart } from '@/hooks/useCart';
import { formatEuros } from '@/lib/format';
import cart from '@/routes/cart';
import checkout from '@/routes/checkout';

import CartItem from './CartItem';

/** Right-hand cart drawer. Cart tools (meter, sort, bulk actions) are added in the cart phase. */
export default function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const { items, total, count } = useCart();
    const close = () => onOpenChange(false);

    return (
        <Drawer
            open={open}
            onOpenChange={onOpenChange}
            side="right"
            title={
                <span className="flex items-baseline gap-2">
                    Mandje
                    {count > 0 && (
                        <span className="text-body font-medium text-muted">
                            {count} {count === 1 ? 'onderdeel' : 'onderdelen'}
                        </span>
                    )}
                </span>
            }
            bodyClassName="px-4"
            footer={
                items.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        <div className="flex items-baseline justify-between text-body">
                            <span className="text-text">Subtotaal</span>
                            <span className="text-h4 tabular-nums text-ink">{formatEuros(total)}</span>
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
                ) : undefined
            }
        >
            {items.length === 0 ? (
                <div className="flex h-full items-center py-8">
                    <EmptyState
                        mascot="ruimte"
                        title="Je mandje is nog leeg"
                        text="Zoek op onderdeelnummer, naam of kleur en bestel per stuk."
                        className="border-none"
                        action={
                            <Button onClick={close} variant="primary">
                                Verder winkelen
                            </Button>
                        }
                    />
                </div>
            ) : (
                <ul className="divide-y divide-line">
                    {items.map((item) => (
                        <li key={item.id}>
                            <CartItem item={item} />
                        </li>
                    ))}
                </ul>
            )}
        </Drawer>
    );
}

