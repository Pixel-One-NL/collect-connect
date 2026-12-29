import { router, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';

import { destroy, store, update } from '@/actions/App/Http/Controllers/CartController';
import { toast } from '@/lib/toast';
import type { CartItem } from '@/types';

type AddOptions = { onSuccess?: () => void };

/** Cart state shared by Inertia plus add / update / remove actions. */
export function useCart() {
    const { cart } = usePage().props;
    const [processing, setProcessing] = useState<number | null>(null);
    const [error, setError] = useState('');

    const items: CartItem[] = cart?.items ?? [];
    const total: number = cart?.total ?? 0;
    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    const open = useCallback(() => {
        window.dispatchEvent(new CustomEvent('cart:open'));
    }, []);

    const addItem = useCallback((productId: number, quantity: number, { onSuccess }: AddOptions = {}) => {
        setProcessing(productId);
        setError('');
        router.post(
            store.url(),
            { product_id: productId, quantity },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => onSuccess?.(),
                onError: (errors) => {
                    const message = Object.values(errors).join(' ');
                    setError(message);
                    toast({ type: 'error', title: 'Niet toegevoegd', message, place: 'cart' });
                },
                onHttpException: (response) => {
                    if (response.status === 429) {
                        toast({ type: 'error', title: 'Even geduld', message: 'Je voegt te snel producten toe. Probeer het zo opnieuw.', place: 'cart' });
                        return false;
                    }
                },
                onFinish: () => setProcessing(null),
            },
        );
    }, []);

    const removeItem = useCallback((productId: number, { onSuccess }: AddOptions = {}) => {
        setProcessing(productId);
        setError('');
        router.delete(destroy.url(productId), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => onSuccess?.(),
            onError: (errors) => setError(Object.values(errors).join(' ')),
            onFinish: () => setProcessing(null),
        });
    }, []);

    const updateQuantity = useCallback((productId: number, quantity: number) => {
        setProcessing(productId);
        setError('');
        router.patch(
            update.url(productId),
            { quantity },
            {
                preserveScroll: true,
                preserveState: true,
                onError: (errors) => setError(Object.values(errors).join(' ')),
                onFinish: () => setProcessing(null),
            },
        );
    }, []);

    return { items, total, count, processing, error, addItem, removeItem, updateQuantity, open };
}
