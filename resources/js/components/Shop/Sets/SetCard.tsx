import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';

import ProductImage from '@/components/Shop/Products/ProductImage';
import { formatNumber } from '@/lib/format';
import type { LegoSet } from '@/types';

/** Set tile in a `compartments` grid: image, name, number, year and size. `compact` is a single row, for long lists. */
export default function SetCard({ set, compact = false }: { set: LegoSet; compact?: boolean }) {
    if (compact) {
        return (
            <article className="group relative flex items-center gap-3.5 rounded-md border border-line bg-surface px-3.5 py-3 transition-colors duration-(--duration-base) hover:border-primary">
                <span className="flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted">
                    {set.image ? <ProductImage src={set.image} alt="" className="size-full" /> : <PackageIcon size={24} aria-hidden="true" />}
                </span>
                <span className="flex min-w-0 flex-col">
                    <span className="text-caption text-muted">{set.set_num}</span>
                    <h3 className="truncate text-body font-semibold text-ink">
                        <Link href={set.url} className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary">
                            {set.name}
                        </Link>
                    </h3>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-caption font-semibold text-primary">
                        Maak deze set compleet
                        <ArrowRightIcon size={12} aria-hidden="true" className="transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" />
                    </span>
                </span>
            </article>
        );
    }

    return (
        <article className="group relative flex min-w-0 flex-col border border-line bg-surface p-3 transition-colors duration-(--duration-fast) hover:z-10 hover:border-primary sm:p-4">
            <ProductImage src={set.image} alt={set.name} className="aspect-[4/3] w-full" />
            <h3 className="mt-3 line-clamp-2 text-body font-semibold text-ink">
                <Link
                    href={set.url}
                    className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
                >
                    {set.name}
                </Link>
            </h3>
            <p className="mt-1 text-caption text-muted">
                {set.set_num}
                {set.year ? `, ${set.year}` : ''}
            </p>
            {set.num_parts ? <p className="text-caption text-muted">{formatNumber(set.num_parts)} onderdelen</p> : null}
        </article>
    );
}
