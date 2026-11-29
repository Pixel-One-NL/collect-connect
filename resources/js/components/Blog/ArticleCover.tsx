import { NewspaperIcon } from '@phosphor-icons/react/dist/csr/Newspaper';

import { cn } from '@/lib/cn';

/** Article cover image, or a stud-patterned placeholder when there is none. */
export default function ArticleCover({ image, alt, className, zoomOnHover = false, loading = 'lazy' }: { image: string | null; alt: string; className?: string; zoomOnHover?: boolean; loading?: 'eager' | 'lazy' }) {
    const zoom = zoomOnHover ? 'transition-transform duration-(--duration-slow) group-hover:scale-[1.02]' : '';

    return (
        <div className={cn('relative overflow-hidden bg-tint', className)}>
            {image ? (
                <img src={image} alt={alt} loading={loading} decoding="async" className={cn('size-full object-cover', zoom)} />
            ) : (
                <div aria-hidden="true" className={cn('flex size-full items-center justify-center bg-gradient-to-br from-primary to-tint', zoom)}>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(255_255_255/0.3)_0_9px,transparent_10px)] bg-size-[36px_36px]" />
                    <NewspaperIcon weight="duotone" size={56} className="relative text-white/90" />
                </div>
            )}
        </div>
    );
}
