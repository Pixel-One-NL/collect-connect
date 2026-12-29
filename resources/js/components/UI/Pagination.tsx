import { Link } from '@inertiajs/react';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';

import { cn } from '@/lib/cn';

type PageLink = { url: string | null; label: string; active: boolean };
type PaginationMeta = { current_page: number; last_page: number; links?: PageLink[] };

export type PaginationProps = {
    /** A Laravel resource collection (`{ meta }`) or a paginator's meta. */
    pagination: { meta?: PaginationMeta } | PaginationMeta | null | undefined;
    label?: string;
    preserveScroll?: boolean;
    /** Id of the list on the page; page links jump to it. */
    fragment?: string;
    className?: string;
};

function toPath(url: string | null, fragment?: string): string | null {
    if (!url) {
        return null;
    }
    const parsed = new URL(url, window.location.origin);
    return `${parsed.pathname}${parsed.search}${fragment ? `#${fragment}` : ''}`;
}

const base =
    'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-md border px-3 text-body font-semibold tabular-nums ' +
    'transition-[background-color,border-color,color] duration-(--duration-fast)';
const idle = 'border-line bg-surface text-ink hover:border-primary hover:bg-tint';
const disabled = 'cursor-not-allowed border-line-soft bg-surface-soft text-muted/60';

/** Previous / numbered / next page links for Laravel paginators. */
export default function Pagination({ pagination, label = 'Paginering', preserveScroll = false, fragment, className }: PaginationProps) {
    const meta = (pagination && 'meta' in pagination && pagination.meta ? pagination.meta : pagination) as PaginationMeta | null | undefined;

    if (!meta || meta.last_page <= 1) {
        return null;
    }

    const links = meta.links ?? [];
    const pages = links.slice(1, -1);
    const previous = toPath(links[0]?.url ?? null, fragment);
    const next = toPath(links.at(-1)?.url ?? null, fragment);

    return (
        <nav aria-label={label} className={cn('mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between', className)}>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
                {previous ? (
                    <Link href={previous} preserveScroll={preserveScroll} rel="prev" className={cn(base, idle)}>
                        <CaretLeftIcon size={14} aria-hidden="true" /> Vorige
                    </Link>
                ) : (
                    <span aria-disabled="true" className={cn(base, disabled)}>
                        <CaretLeftIcon size={14} aria-hidden="true" /> Vorige
                    </span>
                )}

                {pages.map((link, index) => {
                    const href = toPath(link.url, fragment);

                    if (link.active) {
                        return (
                            <span key={index} aria-current="page" className={cn(base, 'border-primary bg-primary text-white')}>
                                {link.label}
                            </span>
                        );
                    }

                    if (!href) {
                        return (
                            <span key={index} aria-hidden="true" className="hidden px-1 text-muted sm:inline">
                                …
                            </span>
                        );
                    }

                    return (
                        <Link key={index} href={href} preserveScroll={preserveScroll} aria-label={`Pagina ${link.label}`} className={cn(base, idle, 'hidden sm:inline-flex')}>
                            {link.label}
                        </Link>
                    );
                })}

                {next ? (
                    <Link href={next} preserveScroll={preserveScroll} rel="next" className={cn(base, idle)}>
                        Volgende <CaretRightIcon size={14} aria-hidden="true" />
                    </Link>
                ) : (
                    <span aria-disabled="true" className={cn(base, disabled)}>
                        Volgende <CaretRightIcon size={14} aria-hidden="true" />
                    </span>
                )}
            </div>
            <span className="text-body text-muted">
                Pagina {meta.current_page} van {meta.last_page}
            </span>
        </nav>
    );
}
