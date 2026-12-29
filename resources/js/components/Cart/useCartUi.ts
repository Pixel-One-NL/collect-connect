import { router } from '@inertiajs/react';
import { useCallback, useMemo, useState } from 'react';

import { clear, destroyMany } from '@/actions/App/Http/Controllers/CartController';
import { useCart } from '@/hooks/useCart';
import { toast } from '@/lib/toast';
import type { CartItem } from '@/types';

export type CartSort = 'added' | 'number' | 'category' | 'color' | 'total';

export const CART_SORTS: { value: CartSort; label: string }[] = [
    { value: 'added', label: 'Laatst toegevoegd' },
    { value: 'number', label: 'Onderdeelnummer' },
    { value: 'category', label: 'Per categorie' },
    { value: 'color', label: 'Per kleur' },
    { value: 'total', label: 'Hoogste bedrag' },
];

const compare = (a: string | null, b: string | null) => (a ?? '').localeCompare(b ?? '', 'nl', { numeric: true });

/** Filter, sort, selection and undo-able removal shared by the cart page and drawer. */
export function useCartUi() {
    const cart = useCart();
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<CartSort>('added');
    const [selecting, setSelecting] = useState(false);
    const [selected, setSelected] = useState<string[]>([]);

    const lines = useMemo(() => {
        const term = query.trim().toLowerCase();
        const filtered = cart.items.filter((item) =>
            !term ? true : [item.name, item.lego_number, item.color, item.category].some((value) => value?.toLowerCase().includes(term)),
        );
        const sorted = [...filtered];

        switch (sort) {
            case 'added':
                return sorted.reverse();
            case 'number':
                return sorted.sort((a, b) => compare(a.lego_number, b.lego_number));
            case 'category':
                return sorted.sort((a, b) => compare(a.category, b.category) || compare(a.name, b.name));
            case 'color':
                return sorted.sort((a, b) => compare(a.color, b.color) || compare(a.name, b.name));
            case 'total':
                return sorted.sort((a, b) => b.price * b.quantity - a.price * a.quantity);
        }
    }, [cart.items, query, sort]);

    const pieces = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    /** Remove one line with a toast that can put it back. */
    const remove = useCallback(
        (item: CartItem) => {
            cart.removeItem(item.id, {
                onSuccess: () =>
                    toast({
                        type: 'info',
                        title: 'Verwijderd',
                        message: `${item.name}${item.color ? ` · ${item.color}` : ''}`,
                        onAction: { label: 'Ongedaan maken', run: () => cart.addItem(item.id, item.quantity) },
                        place: 'cart',
                    }),
            });
        },
        [cart],
    );

    const removeSelected = useCallback(() => {
        router.delete(destroyMany.url(), {
            data: { ids: selected.map(Number) },
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setSelected([]);
                setSelecting(false);
            },
        });
    }, [selected]);

    const clearCart = useCallback(() => {
        router.delete(clear.url(), { preserveScroll: true, preserveState: true, onSuccess: () => setSelected([]) });
    }, []);

    return {
        ...cart,
        lines,
        pieces,
        query,
        setQuery,
        sort,
        setSort,
        selecting,
        setSelecting: (value: boolean) => {
            setSelecting(value);
            if (!value) {
                setSelected([]);
            }
        },
        selected,
        setSelected,
        remove,
        removeSelected,
        clearCart,
    };
}
