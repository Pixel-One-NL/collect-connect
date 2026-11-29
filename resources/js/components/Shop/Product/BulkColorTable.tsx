import { router } from '@inertiajs/react';
import { ShoppingCartIcon } from '@phosphor-icons/react/dist/csr/ShoppingCart';
import { useMemo, useState } from 'react';

import { storeMany } from '@/actions/App/Http/Controllers/CartController';
import Button from '@/components/UI/Button';
import NumberField from '@/components/UI/NumberField';
import Price from '@/components/UI/Price';
import StockLabel from '@/components/UI/StockLabel';
import { SwatchDot } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import { formatCents, formatNumber } from '@/lib/format';
import type { Product } from '@/types';

const INITIAL_ROWS = 8;

/** "Alle kleuren in één keer bestellen": a quantity per colour, one add for all. */
export default function BulkColorTable({ product }: { product: Product }) {
    const [quantities, setQuantities] = useState<Record<number, number>>({});
    const [expanded, setExpanded] = useState(false);
    const [processing, setProcessing] = useState(false);

    const rows = useMemo(
        () => [...product.sibling_colors].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.color.name.localeCompare(b.color.name)),
        [product.sibling_colors],
    );
    const shown = expanded ? rows : rows.slice(0, INITIAL_ROWS);

    const selected = rows.filter((row) => (quantities[row.id] ?? 0) > 0);
    const pieces = selected.reduce((sum, row) => sum + quantities[row.id], 0);
    const amount = selected.reduce((sum, row) => sum + quantities[row.id] * row.price, 0);

    const submit = () => {
        setProcessing(true);
        router.post(
            storeMany.url(),
            { items: selected.map((row) => ({ product_id: row.id, quantity: quantities[row.id] })) },
            { preserveScroll: true, onSuccess: () => setQuantities({}), onFinish: () => setProcessing(false) },
        );
    };

    return (
        <section aria-labelledby="bulk-heading" className="border-t border-line py-10">
            <h2 id="bulk-heading" className="text-h2 text-ink">
                Alle kleuren in één keer bestellen
            </h2>
            <p className="mt-1 text-body-lg text-text">Vul per kleur een aantal in en voeg alles in één keer toe.</p>

            <div className="mt-5 max-w-3xl overflow-x-auto rounded-lg border border-line">
                <table className="w-full text-left text-body">
                    <thead className="bg-surface-soft text-caption font-semibold text-muted">
                        <tr>
                            <th scope="col" className="px-3 py-2">Kleur</th>
                            <th scope="col" className="px-3 py-2">Voorraad</th>
                            <th scope="col" className="px-3 py-2 text-right">Prijs p/st</th>
                            <th scope="col" className="px-3 py-2 text-right">Aantal</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {shown.map((row) => {
                            const value = quantities[row.id] ?? 0;
                            return (
                                <tr key={row.id} className={cn('transition-colors duration-(--duration-fast)', value > 0 && 'bg-tint/50')}>
                                    <th scope="row" className="px-3 py-2 font-medium text-ink">
                                        <span className="flex items-center gap-2">
                                            <SwatchDot color={row.color} className="size-4" />
                                            {row.color.name}
                                        </span>
                                    </th>
                                    <td className="px-3 py-2">
                                        <StockLabel stock={row.stock} short />
                                    </td>
                                    <td className="px-3 py-2 text-right">
                                        <Price cents={row.price} size="sm" />
                                    </td>
                                    <td className="px-3 py-2 text-right">
                                        <NumberField
                                            value={value}
                                            onValueChange={(next) => setQuantities((current) => ({ ...current, [row.id]: Math.min(next ?? 0, row.stock) }))}
                                            min={0}
                                            max={Math.max(row.stock, 0)}
                                            disabled={row.stock < 1}
                                            size="sm"
                                            hideButtons
                                            aria-label={`Aantal ${row.color.name}`}
                                            className="ml-auto w-20"
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 flex max-w-3xl flex-wrap items-center gap-3">
                {rows.length > INITIAL_ROWS && (
                    <Button variant="quiet" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
                        {expanded ? 'Toon minder kleuren' : `Toon alle ${rows.length} kleuren`}
                    </Button>
                )}
                <p className="ml-auto text-body text-text" aria-live="polite">
                    {pieces > 0
                        ? `${formatNumber(pieces)} stuks in ${selected.length} ${selected.length === 1 ? 'kleur' : 'kleuren'} · ${formatCents(amount)}`
                        : 'Nog geen kleuren gekozen'}
                </p>
                <Button disabled={pieces === 0} loading={processing} onClick={submit}>
                    <ShoppingCartIcon size={16} />
                    Voeg selectie toe
                </Button>
            </div>
        </section>
    );
}
