import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube';
import { UserIcon } from '@phosphor-icons/react/dist/csr/User';
import { useState } from 'react';

import { cn } from '@/lib/cn';

/** Product photo that fades in, with an icon placeholder when there is no image. */
export default function ProductImage({ src, alt, type = 'part', className }: { src: string | null; alt: string; type?: 'part' | 'minifig'; className?: string }) {
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        const Icon = type === 'minifig' ? UserIcon : CubeIcon;
        return (
            <span className={cn('flex items-center justify-center rounded-md bg-surface-soft text-line-strong', className)} aria-hidden="true">
                <Icon size={32} />
            </span>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={cn('object-contain transition-[opacity,transform] duration-(--duration-slow)', loaded ? 'opacity-100' : 'opacity-0', className)}
        />
    );
}
