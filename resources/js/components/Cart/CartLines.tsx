import CheckboxGroup from '@/components/UI/CheckboxGroup';

import CartLine from './CartLine';
import MiniCartLine from './MiniCartLine';
import { CartBulkBar } from './CartToolbar';
import type { useCartUi } from './useCartUi';

type Ui = ReturnType<typeof useCartUi>;

/** Bulk bar + lines in one CheckboxGroup so "select all" works. */
export default function CartLines({ ui, compact = false }: { ui: Ui; compact?: boolean }) {
    return (
        <CheckboxGroup value={ui.selected} onValueChange={ui.setSelected} allValues={ui.lines.map((line) => String(line.id))} aria-label="Onderdelen in je mandje" className="gap-0">
            {!compact && <CartBulkBar ui={ui} />}
            {ui.lines.length === 0 ? (
                <p className="py-6 text-center text-body text-muted">Niets in je mandje dat hierop lijkt.</p>
            ) : (
                <ul className="divide-y divide-line">
                    {ui.lines.map((item) => (
                        <li key={item.id} className="animate-fade-in">
                            {compact ? <MiniCartLine item={item} onRemove={ui.remove} /> : <CartLine item={item} selecting={ui.selecting} onRemove={ui.remove} />}
                        </li>
                    ))}
                </ul>
            )}
        </CheckboxGroup>
    );
}
