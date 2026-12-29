import type { ReactNode } from 'react';

import Container from '@/components/Container';
import Breadcrumbs, { type Crumb } from '@/components/UI/Breadcrumbs';

export type PageHeaderProps = {
    breadcrumbs: Crumb[];
    title: ReactNode;
    lead?: ReactNode;
    /** Bottom-aligned illustration; give it `-mb-8` to stand on the band's edge. */
    figure?: ReactNode;
    /** Search field or filters below the lead; bring your own `mt-5`. */
    children?: ReactNode;
};

/** Tinted band that opens a page: breadcrumbs, title and lead, always with the same spacing. */
export default function PageHeader({ breadcrumbs, title, lead, figure, children }: PageHeaderProps) {
    return (
        <section className="bg-tint">
            <Container className="flex items-end gap-6 pb-8 pt-4">
                <div className="min-w-0 flex-1">
                    <Breadcrumbs items={breadcrumbs} />
                    <h1 className="mt-4 text-h1 text-ink">{title}</h1>
                    {lead && <p className="mt-2 max-w-2xl text-body-lg text-text">{lead}</p>}
                    {children}
                </div>
                {figure}
            </Container>
        </section>
    );
}
