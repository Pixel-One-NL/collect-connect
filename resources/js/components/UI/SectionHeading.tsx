import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type SectionHeadingProps = {
    eyebrow?: ReactNode;
    title: ReactNode;
    lead?: ReactNode;
    href?: string;
    linkLabel?: ReactNode;
    id?: string;
    as?: 'h1' | 'h2' | 'h3';
    /** Light text for dark sections. */
    onDark?: boolean;
    className?: string;
};

/** Eyebrow + title + lead, with an optional "see all" link on the right. */
export default function SectionHeading({ eyebrow, title, lead, href, linkLabel = 'Bekijk alles', id, as: Heading = 'h2', onDark = false, className }: SectionHeadingProps) {
    return (
        <div className={cn('mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
            <div className="max-w-2xl">
                {eyebrow && <p className={cn('eyebrow mb-1', onDark ? 'text-accent' : 'text-primary')}>{eyebrow}</p>}
                <Heading id={id} className={cn('text-h2', onDark ? 'text-white' : 'text-ink')}>
                    {title}
                </Heading>
                {lead && <p className={cn('mt-1 text-body-lg', onDark ? 'text-on-dark-muted' : 'text-text')}>{lead}</p>}
            </div>
            {href && <LinkArrow href={href}>{linkLabel}</LinkArrow>}
        </div>
    );
}

/** Text link with a trailing arrow that nudges right on hover. */
export function LinkArrow({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
    return (
        <Link href={href} className={cn('group inline-flex items-center gap-1.5 text-body font-semibold text-primary hover:text-primary-hover', className)}>
            {children}
            <ArrowRightIcon size={16} className="transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
    );
}
