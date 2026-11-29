import { Link } from '@inertiajs/react';

import { cn } from '@/lib/cn';
import { home } from '@/routes';

/** Brand logo linking home: full wordmark from `sm`, icon only below. */
export default function Logo({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
    return (
        <Link href={home()} className={cn('flex shrink-0 items-center rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary', className)}>
            <img src="/images/coco-logo-full.svg" alt="Collect2Connect – naar de homepage" width={174} height={32} className={cn('hidden w-auto sm:block', size === 'lg' ? 'h-9' : 'h-8')} />
            <img src="/images/coco-icon.svg" alt="Collect2Connect" width={32} height={32} className="size-8 sm:hidden" />
        </Link>
    );
}
