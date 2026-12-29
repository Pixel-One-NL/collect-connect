import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { toQuery, type ActiveFilters } from './types';

/**
 * Applies filter changes as a full Inertia visit (so every prop, including the
 * merged product list, is replaced), keeping scroll.
 *
 * `selected` is what the shopper picked, ahead of the server: controls respond at once,
 * and a change made while results are loading adds to the previous one.
 */
export function useCatalogFilters(active: ActiveFilters) {
    const [selected, setSelected] = useState(active);
    const [loading, setLoading] = useState(false);
    const latest = useRef(active);
    const confirmed = useRef(active);
    const visit = useRef(0);
    const pending = useRef(false);

    const show = useCallback((filters: ActiveFilters) => {
        latest.current = filters;
        setSelected(filters);
    }, []);

    // New results, or the browser's back button.
    useEffect(() => {
        confirmed.current = active;
        if (!pending.current) {
            show(active);
        }
    }, [active, show]);

    const apply = useCallback(
        (changes: Partial<ActiveFilters>) => {
            const id = ++visit.current;
            const next = { ...latest.current, ...changes };
            pending.current = true;
            show(next);
            setLoading(true);

            router.get(window.location.pathname, toQuery(next), {
                preserveState: true,
                preserveScroll: true,
                onFinish: (finished) => {
                    // A newer change replaced this one and is still loading.
                    if (id !== visit.current) {
                        return;
                    }
                    pending.current = false;
                    setLoading(false);
                    if (!finished.completed) {
                        show(confirmed.current);
                    }
                },
            });
        },
        [show],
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

    return { selected, apply, clear, loading };
}
