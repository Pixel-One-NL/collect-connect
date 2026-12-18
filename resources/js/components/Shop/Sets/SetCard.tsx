import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';

import ProductImage from '@/components/Shop/Products/ProductImage';
import type { LegoSet } from '@/types';

/** Set tile: image, number · year, name and a "complete it" call to action. `compact` is a single row, for long lists. */
export default function SetCard({ set, compact = false }: { set: LegoSet; compact?: boolean }) {
    if (compact) {
        return (
            <article className="group relative flex items-center gap-3.5 rounded-lg border border-line bg-surface px-3.5 py-3 transition-colors duration-(--duration-base) hover:border-accent">
                <span className="flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-soft text-muted">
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
        <article className="group relative flex flex-col rounded-lg border border-line bg-surface p-3 shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised">
            <div className="mb-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-surface-soft">
                <ProductImage src={set.image} alt={set.name} className="size-full group-hover:scale-[1.02]" />
            </div>
            <p className="text-caption font-semibold text-muted">
                Set {set.set_num}
                {set.year ? ` · ${set.year}` : ''}
            </p>
            <h3 className="mt-0.5 line-clamp-2 text-body font-semibold text-ink">
                <Link href={set.url} className="after:absolute after:inset-0 after:content-[''] hover:text-primary">
                    {set.name}
                </Link>
            </h3>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-caption font-semibold text-primary">
                <PackageIcon size={14} aria-hidden="true" />
                Maak deze set compleet
            </span>
        </article>
    );
}
