import type { CSSProperties } from 'react';

import { cn } from '@/lib/cn';

type SwatchColor = { hex: string; name?: string; is_transparent?: boolean } | null | undefined;

export function swatchStyle(color: SwatchColor): CSSProperties {
    const hex = color?.hex ? `#${color.hex.replace('#', '')}` : '#e3e8ef';
    const transparent = color?.is_transparent || color?.name?.toLowerCase().startsWith('trans');

    return transparent
        ? { backgroundImage: `linear-gradient(135deg, ${hex} 0 50%, color-mix(in srgb, ${hex} 45%, white) 50% 100%)` }
        : { backgroundColor: hex };
}

/** Small round colour dot next to a colour name. */
export function SwatchDot({ color, className }: { color: SwatchColor; className?: string }) {
    return <span aria-hidden="true" className={cn('inline-block size-3 shrink-0 rounded-full ring-1 ring-ink/15 ring-inset', className)} style={swatchStyle(color)} />;
}

/** Larger colour square for pickers and tiles. */
export default function Swatch({ color, size = 'md', className }: { color: SwatchColor; size?: 'sm' | 'md' | 'lg'; className?: string }) {
    const sizes = { sm: 'size-6', md: 'size-8', lg: 'size-12' };

    return <span aria-hidden="true" className={cn('inline-block shrink-0 rounded-md ring-1 ring-ink/15 ring-inset', sizes[size], className)} style={swatchStyle(color)} />;
}
