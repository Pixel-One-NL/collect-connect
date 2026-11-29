import { CheckSquareIcon } from '@phosphor-icons/react/dist/csr/CheckSquare';
import { DotsThreeIcon } from '@phosphor-icons/react/dist/csr/DotsThree';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash';
import { useState } from 'react';

import AlertDialog from '@/components/UI/AlertDialog';
import Button from '@/components/UI/Button';
import Checkbox from '@/components/UI/Checkbox';
import Input from '@/components/UI/Input';
import Menu from '@/components/UI/Menu';
import Select from '@/components/UI/Select';

import { CART_SORTS, type CartSort, type useCartUi } from './useCartUi';

type Ui = ReturnType<typeof useCartUi>;

/** Cart actions: search, sort, selection mode, more-actions menu with "clear". */
export function CartActions({ ui }: { ui: Ui }) {
    const [confirmClear, setConfirmClear] = useState(false);

    return (
        <div className="flex items-center gap-1">
            <Button variant={ui.selecting ? 'secondary' : 'quiet'} size="sm" aria-pressed={ui.selecting} onClick={() => ui.setSelecting(!ui.selecting)}>
                <CheckSquareIcon size={16} />
                Selecteren
            </Button>
            <Menu
                trigger={
                    <Button variant="quiet" size="sm" iconOnly aria-label="Meer acties">
                        <DotsThreeIcon size={18} weight="bold" />
                    </Button>
                }
                items={[{ label: 'Mandje leegmaken', icon: <TrashIcon size={16} />, danger: true, onClick: () => setConfirmClear(true) }]}
            />
            <AlertDialog
                open={confirmClear}
                onOpenChange={setConfirmClear}
                title="Mandje leegmaken?"
                description="Je haalt alle onderdelen uit je mandje. Dit kun je niet ongedaan maken."
                confirmLabel="Mandje leegmaken"
                destructive
                onConfirm={ui.clearCart}
            />
        </div>
    );
}

export function CartFilterBar({ ui }: { ui: Ui }) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Input
                label="Zoek in je mandje"
                hideLabel
                type="search"
                size="sm"
                value={ui.query}
                onChange={(event) => ui.setQuery(event.target.value)}
                placeholder="Zoek in je mandje"
                leading={<MagnifyingGlassIcon size={14} />}
                className="min-w-40 flex-1"
            />
            <Select<CartSort> label="Sorteer" hideLabel size="sm" value={ui.sort} onValueChange={ui.setSort} options={CART_SORTS} triggerClassName="min-w-40" />
        </div>
    );
}

/** Shown in selection mode: select all + bulk remove. */
export function CartBulkBar({ ui }: { ui: Ui }) {
    if (!ui.selecting) {
        return null;
    }

    return (
        <div className="flex animate-rise-in items-center gap-3 rounded-md bg-surface-soft px-3 py-2">
            <Checkbox parent aria-label="Alles selecteren" />
            <span className="flex-1 text-body text-text" aria-live="polite">
                {ui.selected.length} geselecteerd
            </span>
            <Button variant="danger" size="sm" disabled={ui.selected.length === 0} onClick={ui.removeSelected}>
                <TrashIcon size={14} />
                Verwijder
            </Button>
        </div>
    );
}
