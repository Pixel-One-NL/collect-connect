import { useEffect, useState } from 'react';

import { searchAll } from '@/services/search.js';

export type SearchColor = { id: number | string; stock: number; price: number; image: string | null; color: { name: string; hex: string | null } };
export type ProductHit = {
    id: number | string;
    title: string;
    image: string | null;
    lego_number: string | null;
    url: string;
    priceMin: number | null;
    priceMax: number | null;
    sibling_colors: SearchColor[];
};
export type SetHit = { id: number | string; set_num: string; name: string; year: number; num_parts: number; image: string | null; url: string };
export type SearchHits = { products: ProductHit[]; minifigs: ProductHit[]; sets: SetHit[] };

const EMPTY: SearchHits = { products: [], minifigs: [], sets: [] };
const DEBOUNCE_MS = 200;

/** Debounced live search against /api/search; aborts stale requests. */
export function useSearchResults(query: string) {
    const term = query.trim();
    const [hits, setHits] = useState<SearchHits>(EMPTY);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (term === '') {
            setHits(EMPTY);
            setLoading(false);
            setError(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        setError(false);

        const timer = window.setTimeout(() => {
            searchAll(term, { signal: controller.signal })
                .then((data: SearchHits) => {
                    setHits(data);
                    setLoading(false);
                })
                .catch((reason: unknown) => {
                    if ((reason as Error)?.name !== 'AbortError') {
                        setHits(EMPTY);
                        setError(true);
                        setLoading(false);
                    }
                });
        }, DEBOUNCE_MS);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [term, attempt]);

    return { term, hits, loading, error, retry: () => setAttempt((value) => value + 1) };
}
