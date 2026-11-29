import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';

import { toQuery, type ActiveFilters } from './types';

/**
 * Applies filter changes as a full Inertia visit (so every prop, including the
 * merged product list, is replaced), keeping scroll and replacing history.
 */
export function useCatalogFilters(active: ActiveFilters) {
    const [loading, setLoading] = useState(false);

    useEffect(() => router.on('finish', () => setLoading(false)), []);

    const apply = useCallback(
        (changes: Partial<ActiveFilters>) => {
            const next = { ...active, ...changes };
            setLoading(true);
            router.get(window.location.pathname, toQuery(next), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onFinish: () => setLoading(false),
            });
        },
        [active],
    );

    const clear = useCallback(
        () =>
            apply({
                categories: [],
                colors: [],
                themes: [],
                group: null,
                in_stock: true,
                min_stock: false,
                price_min: null,
                price_max: null,
                year_from: null,
                year_to: null,
            }),
        [apply],
    );

    return { apply, clear, loading };
}
