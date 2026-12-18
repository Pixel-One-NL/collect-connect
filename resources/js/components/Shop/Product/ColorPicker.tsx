import { router } from '@inertiajs/react';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useMemo, useState } from 'react';

import Input from '@/components/UI/Input';
import { SwatchDot } from '@/components/UI/Swatch';
import Switch from '@/components/UI/Switch';
import Tooltip from '@/components/UI/Tooltip';
import { cn } from '@/lib/cn';
import type { Product, SiblingColor } from '@/types';

/**
 * Colour swatches for a part. Every colour is its own product page; choosing one
 * visits it (prefetched on hover) while keeping the scroll position.
 */
export default function ColorPicker({ product }: { product: Product }) {
    const [search, setSearch] = useState('');
    const [onlyInStock, setOnlyInStock] = useState(false);

    const colors = useMemo(
        () => [...product.sibling_colors].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.color.name.localeCompare(b.color.name)),
        [product.sibling_colors],
    );

    const visible = colors.filter(
        (variant) => (!onlyInStock || variant.stock > 0 || variant.id === product.id) && variant.color.name.toLowerCase().includes(search.trim().toLowerCase()),
    );

    const select = (variant: SiblingColor | undefined) => {
        if (variant?.url && variant.id !== product.id) {
            router.visit(variant.url, { preserveScroll: true, replace: true });
        }
    };

    return (
        <section aria-labelledby="color-heading" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <h2 id="color-heading" className="text-h4 text-ink">
                    Kies je kleur: <span className="text-primary">{product.color?.name}</span>
                </h2>
                <Switch label="Alleen op voorraad" checked={onlyInStock} onCheckedChange={setOnlyInStock} />
            </div>

            {colors.length > 12 && (
                <Input label="Zoek een kleur" hideLabel type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Zoek kleur, bijv. tan of trans" />
            )}

            <RadioGroup
                value={String(product.id)}
                onValueChange={(value) => select(colors.find((variant) => String(variant.id) === value))}
                aria-labelledby="color-heading"
                className="flex flex-wrap gap-1.5"
            >
                {visible.map((variant) => (
                    <Tooltip key={variant.id} label={`${variant.color.name}${variant.stock > 0 ? '' : ' · uitverkocht'}`}>
                        <Radio.Root
                            value={String(variant.id)}
                            aria-label={`${variant.color.name}${variant.stock > 0 ? '' : ', uitverkocht'}`}
                            onPointerEnter={() => variant.url && router.prefetch(variant.url, { method: 'get' }, { cacheFor: '30s' })}
                            className={cn(
                                'relative flex size-7 cursor-pointer items-center justify-center rounded-md ring-offset-2 outline-none transition-[box-shadow,transform] duration-(--duration-fast)',
                                'hover:scale-105 focus-visible:ring-2 focus-visible:ring-primary/50 data-checked:ring-2 data-checked:ring-ink',
                            )}
                        >
                            <SwatchDot color={variant.color} className={cn('size-7 rounded-md', variant.stock < 1 && 'opacity-30')} />
                            {variant.stock < 1 && <span aria-hidden="true" className="absolute h-px w-7 rotate-45 bg-ink/60" />}
                        </Radio.Root>
                    </Tooltip>
                ))}
            </RadioGroup>
            {visible.length === 0 && <p className="text-body text-muted">Geen kleur gevonden. Probeer een andere zoekterm.</p>}
        </section>
    );
}
