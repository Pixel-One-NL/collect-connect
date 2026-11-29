import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { router, usePage } from '@inertiajs/react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import Button from '@/components/UI/Button';
import { backdropClasses } from '@/components/UI/Dialog';
import { popupMotion } from '@/components/UI/motion';
import { Kbd } from '@/components/UI/Primitives';
import { cn } from '@/lib/cn';
import { search as searchRoute } from '@/routes/catalog';

import SearchResults from './SearchResults';

const PLACEHOLDER = 'Zoek op nummer, naam, kleur of set';

function submitSearch(query: string) {
    const trimmed = query.trim();
    if (trimmed) {
        router.visit(searchRoute({ query: { q: trimmed } }));
    }
}

/** Popular searches shown before the user types. */
function PopularSearches({ onPick }: { onPick: (query: string) => void }) {
    const { shop } = usePage().props;

    return (
        <div className="p-4">
            <p className="eyebrow mb-2 text-muted">Vaak gezocht</p>
            <ul className="flex flex-wrap gap-2">
                {shop.popularSearches.map((term) => (
                    <li key={term}>
                        <button
                            type="button"
                            onClick={() => onPick(term)}
                            className="h-8 cursor-pointer rounded-full border border-line px-3 text-body font-medium text-ink transition-colors duration-(--duration-fast) hover:border-primary hover:bg-tint"
                        >
                            {term}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/**
 * Header search. Desktop: inline field with a results panel underneath and a `/`
 * shortcut. Mobile: an icon that opens a full-screen search dialog.
 */
export default function HeaderSearch() {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const panelId = useId();

    // `/` focuses the search from anywhere that isn't a text field.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
            if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
                event.preventDefault();
                if (window.matchMedia('(min-width: 768px)').matches) {
                    inputRef.current?.focus();
                } else {
                    setMobileOpen(true);
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    // Other components (e.g. home hero) can open the search with a prefilled query.
    useEffect(() => {
        const onOpen = (event: Event) => {
            const detail = (event as CustomEvent<{ query?: string }>).detail;
            if (detail?.query) {
                setQuery(detail.query);
            }
            if (window.matchMedia('(min-width: 768px)').matches) {
                inputRef.current?.focus();
                setOpen(true);
            } else {
                setMobileOpen(true);
            }
        };
        window.addEventListener('search:open', onOpen);
        return () => window.removeEventListener('search:open', onOpen);
    }, []);

    // Close on navigation and on outside clicks.
    useEffect(
        () =>
            router.on('start', () => {
                setOpen(false);
                setMobileOpen(false);
            }),
        [],
    );

    useEffect(() => {
        if (!open) {
            return;
        }
        const onPointer = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('pointerdown', onPointer);
        return () => document.removeEventListener('pointerdown', onPointer);
    }, [open]);

    const onSubmit = (event: FormEvent) => {
        event.preventDefault();
        submitSearch(query);
    };

    const pick = (term: string) => {
        setQuery(term);
        inputRef.current?.focus();
    };

    const panel = query.trim() ? <SearchResults query={query} /> : <PopularSearches onPick={pick} />;

    return (
        <>
            {/* Desktop */}
            <div ref={rootRef} className="relative hidden w-full max-w-xl md:block">
                <form role="search" onSubmit={onSubmit} className="relative flex items-center">
                    <MagnifyingGlassIcon size={18} className="pointer-events-none absolute left-3 text-muted" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="search"
                        name="q"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setOpen(true);
                        }}
                        onFocus={() => setOpen(true)}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') {
                                setOpen(false);
                                inputRef.current?.blur();
                            }
                        }}
                        placeholder={PLACEHOLDER}
                        aria-label="Zoek in alle onderdelen, minifiguren en sets"
                        aria-expanded={open}
                        aria-controls={panelId}
                        autoComplete="off"
                        spellCheck={false}
                        className={cn(
                            'h-11 w-full rounded-lg border border-line bg-surface-soft pl-10 pr-10 text-body text-ink placeholder:text-muted',
                            'transition-[border-color,box-shadow,background-color] duration-(--duration-fast) outline-none',
                            'hover:border-line-strong focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/20',
                            '[&::-webkit-search-cancel-button]:hidden',
                        )}
                    />
                    {query ? (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                inputRef.current?.focus();
                            }}
                            aria-label="Wis zoekopdracht"
                            className="absolute right-2 flex size-7 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-line-soft hover:text-ink"
                        >
                            <XIcon size={14} />
                        </button>
                    ) : (
                        <Kbd className="pointer-events-none absolute right-3">/</Kbd>
                    )}
                </form>
                {open && (
                    <div
                        id={panelId}
                        className={cn(
                            'absolute left-0 right-0 top-full z-40 mt-2 max-h-[min(70vh,40rem)] overflow-y-auto rounded-xl border border-line bg-surface shadow-float lg:-right-24',
                            'animate-rise-in',
                        )}
                    >
                        {panel}
                    </div>
                )}
            </div>

            {/* Mobile */}
            <BaseDialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                <BaseDialog.Trigger render={<Button variant="quiet" size="lg" iconOnly aria-label="Zoeken" className="md:hidden" />}>
                    <MagnifyingGlassIcon size={22} />
                </BaseDialog.Trigger>
                <BaseDialog.Portal>
                    <BaseDialog.Backdrop className={backdropClasses} />
                    <BaseDialog.Popup className={cn('fixed inset-0 z-50 flex flex-col bg-surface outline-none', popupMotion)}>
                        <BaseDialog.Title className="sr-only">Zoeken</BaseDialog.Title>
                        <form role="search" onSubmit={onSubmit} className="flex items-center gap-2 border-b border-line p-3">
                            <MagnifyingGlassIcon size={18} className="ml-1 shrink-0 text-muted" aria-hidden="true" />
                            <input
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder={PLACEHOLDER}
                                aria-label="Zoek in alle onderdelen, minifiguren en sets"
                                autoComplete="off"
                                autoFocus
                                className="h-11 min-w-0 flex-1 bg-transparent text-body-lg text-ink outline-none placeholder:text-muted"
                            />
                            <BaseDialog.Close render={<Button variant="quiet" iconOnly aria-label="Zoeken sluiten" />}>
                                <XIcon size={20} />
                            </BaseDialog.Close>
                        </form>
                        <div className="min-h-0 flex-1 overflow-y-auto">{query.trim() ? <SearchResults query={query} /> : <PopularSearches onPick={setQuery} />}</div>
                    </BaseDialog.Popup>
                </BaseDialog.Portal>
            </BaseDialog.Root>
        </>
    );
}
