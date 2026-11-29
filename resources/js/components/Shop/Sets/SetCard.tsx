import { Link } from '@inertiajs/react';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';

import ProductImage from '@/components/Shop/Products/ProductImage';
import type { LegoSet } from '@/types';

/** Set tile: image, number · year, name and a "complete it" call to action. */
export default function SetCard({ set }: { set: LegoSet }) {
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
