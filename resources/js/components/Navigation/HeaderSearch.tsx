import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { router, usePage } from '@inertiajs/react';
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import { forwardRef, useEffect, useId, useMemo, useRef, useState, type ComponentProps, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';

import { buttonClasses } from '@/components/UI/Button';
import { cn } from '@/lib/cn';
import { search as searchRoute } from '@/routes/catalog';

import SearchPanel, { buildOptions, type SearchFilter } from './SearchPanel';
import { useSearchResults } from './useSearchResults';

const PLACEHOLDER = 'Zoek op nummer, naam, kleur of set';

type SearchBoxProps = Omit<ComponentProps<'input'>, 'size' | 'value' | 'onChange'> & {
    value: string;
    onValueChange: (value: string) => void;
    size?: 'md' | 'lg';
    loading?: boolean;
    /** Button glued to the right edge, e.g. "Zoeken" in the hero. */
    submit?: ReactNode;
    onClear?: () => void;
    formClassName?: string;
    onSubmit: (event: FormEvent) => void;
};

/**
 * The search field: strong border, spinner while loading, clear button with a
 * value, and an optional submit button in place of the search icon.
 */
export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox(
    { value, onValueChange, size = 'md', loading = false, submit, onClear, formClassName, onSubmit, className, ...inputProps },
    ref,
) {
    const lg = size === 'lg';

    return (
        <form
            role="search"
            onSubmit={onSubmit}
            className={cn(
                'flex items-center gap-2 rounded-md border border-line-strong bg-surface pl-3',
                'transition-[border-color,box-shadow] duration-(--duration-fast) hover:border-ink',
                'focus-within:border-primary focus-within:shadow-[0_0_0_1px_var(--color-primary)] focus-within:hover:border-primary',
                lg ? 'h-11' : 'h-10',
                submit ? 'pr-0' : 'pr-1',
                formClassName,
            )}
        >
            {!submit && <MagnifyingGlassIcon size={18} className="shrink-0 text-muted" aria-hidden="true" />}
            <input
                ref={ref}
                type="search"
                name="q"
                value={value}
                onChange={(event) => onValueChange(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                className={cn(
                    'h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden',
                    // 16px on phones so iOS does not zoom in on focus.
                    lg ? 'text-body-lg' : 'text-body-lg md:text-body',
                    className,
                )}
                {...inputProps}
            />
            {loading && <span aria-hidden="true" className="mr-1 size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-primary [animation-timing-function:linear]" />}
            {!loading && value !== '' && (
                <button
                    type="button"
                    onClick={() => {
                        onValueChange('');
                        onClear?.();
                    }}
                    aria-label="Wis zoekopdracht"
                    className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-(--duration-fast) hover:bg-surface-soft hover:text-ink"
                >
                    <XIcon size={16} />
                </button>
            )}
            {submit}
        </form>
    );
});

/** Search state shared by the desktop dropdown and the mobile overlay. */
function useSearchController() {
    const { shop } = usePage().props;
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<SearchFilter>('all');
    const [activeIndex, setActiveIndex] = useState(-1);
    const { term, hits, loading, error, retry } = useSearchResults(query);
    const options = useMemo(() => buildOptions(hits, filter, shop.popularSearches, term), [hits, filter, shop.popularSearches, term]);
    const listboxId = useId();
    const optionId = (index: number) => `${listboxId}-option-${index}`;

    useEffect(() => {
        setActiveIndex(-1);
    }, [term, filter, hits]);

    useEffect(() => setFilter('all'), [term]);

    const submit = () => {
        const option = options[activeIndex];
        if (option?.href) {
            router.visit(option.href);
        } else if (option?.pick) {
            setQuery(option.pick);
        } else if (term !== '') {
            router.visit(searchRoute.url({ query: { q: term } }));
        }
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (options.length === 0) {
                return;
            }
            const step = event.key === 'ArrowDown' ? 1 : -1;
            // Cycles through the rows and back to the field itself (-1).
            setActiveIndex((current) => {
                const next = current + step;
                if (next >= options.length) {
                    return -1;
                }

                return next < -1 ? options.length - 1 : next;
            });
        }
    };

    return { query, setQuery, filter, setFilter, activeIndex, setActiveIndex, term, hits, loading, error, retry, options, listboxId, optionId, submit, onKeyDown };
}

/**
 * Header search. Desktop: inline field with a results panel underneath and a `/`
 * shortcut. Phones: a field-shaped button that opens a full-screen search.
 */
export default function HeaderSearch() {
    const search = useSearchController();
    const [open, setOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // `/` focuses the search from anywhere that isn't a text field.
    useEffect(() => {
        const onKey = (event: globalThis.KeyboardEvent) => {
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

    // Other components can open the search with a prefilled query.
    useEffect(() => {
        const onOpen = (event: Event) => {
            const detail = (event as CustomEvent<{ query?: string }>).detail;
            if (detail?.query) {
                search.setQuery(detail.query);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
        search.submit();
    };

    const comboboxProps = (expanded: boolean) => ({
        role: 'combobox' as const,
        'aria-expanded': expanded,
        'aria-controls': search.listboxId,
        'aria-autocomplete': 'list' as const,
        'aria-activedescendant': search.activeIndex >= 0 ? search.optionId(search.activeIndex) : undefined,
        'aria-label': 'Zoek in alle onderdelen, minifiguren en sets',
        placeholder: PLACEHOLDER,
    });

    const pick = (term: string) => {
        search.setQuery(term);
        inputRef.current?.focus();
    };

    const panelProps = {
        listboxId: search.listboxId,
        optionId: search.optionId,
        term: search.term,
        hits: search.hits,
        options: search.options,
        activeIndex: search.activeIndex,
        filter: search.filter,
        loading: search.loading,
        error: search.error,
        onRetry: search.retry,
        onFilter: search.setFilter,
        onPick: pick,
        onHover: search.setActiveIndex,
    };

    const hasPanelContent = search.term !== '' || search.options.length > 0;

    return (
        <>
            {/* Desktop */}
            <div ref={rootRef} className="relative hidden w-full max-w-[720px] min-w-0 md:block">
                <SearchBox
                    ref={inputRef}
                    value={search.query}
                    onValueChange={(value) => {
                        search.setQuery(value);
                        setOpen(true);
                    }}
                    onSubmit={onSubmit}
                    onClear={() => inputRef.current?.focus()}
                    loading={search.loading}
                    submit={
                        <button type="submit" aria-label="Zoeken" className={cn(buttonClasses({ iconOnly: true }), '-mr-px h-[calc(100%+2px)]! w-12! rounded-l-none!')}>
                            <MagnifyingGlassIcon size={20} weight="bold" aria-hidden="true" />
                        </button>
                    }
                    onFocus={() => setOpen(true)}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                            setOpen(false);
                            inputRef.current?.blur();
                            return;
                        }
                        setOpen(true);
                        search.onKeyDown(event);
                    }}
                    {...comboboxProps(open && hasPanelContent)}
                />
                {open && hasPanelContent && (
                    <SearchPanel
                        {...panelProps}
                        className="absolute left-0 top-full z-30 max-h-[min(72vh,600px)] w-[max(100%,560px)] max-w-[calc(100vw-32px)] rounded-b-md shadow-float"
                    />
                )}
            </div>

            {/* Phones */}
            <BaseDialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                <BaseDialog.Trigger
                    render={
                        <button
                            type="button"
                            className="flex h-10 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-surface px-3 text-left text-body text-muted transition-colors duration-(--duration-fast) hover:border-ink md:hidden"
                        />
                    }
                >
                    <MagnifyingGlassIcon size={18} aria-hidden="true" />
                    <span className="truncate">{search.query || PLACEHOLDER}</span>
                </BaseDialog.Trigger>
                <BaseDialog.Portal>
                    <BaseDialog.Popup className="fixed inset-0 z-50 flex flex-col bg-surface px-4 pt-2 outline-none transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0">
                        <BaseDialog.Title className="sr-only">Zoeken</BaseDialog.Title>
                        <div className="flex items-center gap-1">
                            <BaseDialog.Close
                                render={
                                    <button
                                        type="button"
                                        aria-label="Terug"
                                        className="-ml-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink hover:bg-surface-soft"
                                    />
                                }
                            >
                                <ArrowLeftIcon size={20} />
                            </BaseDialog.Close>
                            <SearchBox
                                value={search.query}
                                onValueChange={search.setQuery}
                                onSubmit={onSubmit}
                                loading={search.loading}
                                autoFocus
                                onKeyDown={search.onKeyDown}
                                formClassName="flex-1"
                                {...comboboxProps(hasPanelContent)}
                            />
                        </div>
                        <SearchPanel {...panelProps} onPick={search.setQuery} className="-mx-4 mt-2 min-h-0 flex-1 border-t border-line" />
                    </BaseDialog.Popup>
                </BaseDialog.Portal>
            </BaseDialog.Root>
        </>
    );
}
