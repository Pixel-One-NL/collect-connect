import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type SectionHeadingProps = {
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

/** Title + lead, with an optional "see all" link on the right. */
export default function SectionHeading({ title, lead, href, linkLabel = 'Bekijk alles', id, as: Heading = 'h2', onDark = false, className }: SectionHeadingProps) {
    return (
        <div className={cn('mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
            <div className="max-w-2xl">
                <Heading id={id} className={cn('text-h2', onDark ? 'text-white' : 'text-ink')}>
                    {title}
                </Heading>
                {lead && <p className={cn('mt-1 text-body-lg', onDark ? 'text-on-dark-muted' : 'text-text')}>{lead}</p>}
            </div>
            {href && <TextLink href={href}>{linkLabel}</TextLink>}
        </div>
    );
}

/** Underlined text link, e.g. "Alle onderdelen". */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
    return (
        <Link href={href} className={cn('text-body font-semibold text-primary underline underline-offset-4 hover:text-primary-hover', className)}>
            {children}
        </Link>
    );
}
