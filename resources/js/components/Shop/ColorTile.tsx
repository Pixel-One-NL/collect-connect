import { Link } from '@inertiajs/react';
import { useState } from 'react';

import { swatchStyle } from '@/components/UI/Swatch';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import catalog from '@/routes/catalog';

export type ColorTileData = { id: number; name: string; hex: string; is_transparent: boolean; image: string | null; count: number };

/**
 * One colour in a `compartments` list: the same brick in that colour (a flat swatch without a photo), linking to its parts.
 * `stacked` puts the name below the brick, `row` puts it to the right.
 */
export default function ColorTile({ color, layout = 'stacked' }: { color: ColorTileData; layout?: 'stacked' | 'row' }) {
    const [failed, setFailed] = useState(false);
    const row = layout === 'row';

    return (
        <li className="relative min-w-0 border border-line bg-surface transition-colors duration-(--duration-fast) focus-within:z-10 hover:z-10 hover:border-primary">
            <Link
                href={catalog.parts.url({ query: { colors: [color.id] } })}
                className={cn('group flex h-full focus-visible:-outline-offset-2', row ? 'items-center gap-2 p-2 sm:gap-3 sm:p-3' : 'flex-col p-2 pb-3 text-center sm:p-4')}
            >
                <span aria-hidden="true" className={cn('flex aspect-square items-center justify-center', row ? 'w-10 shrink-0 sm:w-14' : 'w-full')}>
                    {color.image && !failed ? (
                        <img src={color.image} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-contain" />
                    ) : (
                        <span style={swatchStyle(color)} className="size-4/5 rounded-md ring-1 ring-ink/15 ring-inset" />
                    )}
                </span>
                <span className={cn('flex min-w-0 flex-col', !row && 'mt-1')}>
                    <span className="text-body font-semibold text-ink group-hover:text-primary">{color.name}</span>
                    <span className="text-caption text-muted">
                        {formatNumber(color.count)} {color.count === 1 ? 'onderdeel' : 'onderdelen'}
                    </span>
                </span>
            </Link>
        </li>
    );
}
