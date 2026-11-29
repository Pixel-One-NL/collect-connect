import { Head } from '@inertiajs/react';

import Container from '@/components/Container';
import Blocks, { type CmsBlock } from '@/components/Content/Blocks';
import PageToc, { type TocEntry } from '@/components/Content/PageToc';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import { cn } from '@/lib/cn';
import { home } from '@/routes';

type Page = { title: string; slug: string; meta_title: string | null; meta_description: string | null; blocks: CmsBlock[] | null };

export default function CmsPage({ page, toc }: { page: Page; toc: TocEntry[] }) {
    const blocks = page.blocks ?? [];
    const withToc = blocks.some((block) => block.type === 'toc') && toc.length > 0;

    return (
        <>
            <Head title={page.meta_title || page.title}>
                <meta name="description" content={page.meta_description || ''} />
            </Head>
            <section className="bg-tint">
                <Container className="pb-8 pt-4">
                    <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: page.title }]} />
                    <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">{page.title}</h1>
                </Container>
            </section>
            <Container className={cn('py-10', withToc ? 'grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12' : 'max-w-4xl')}>
                {withToc && <PageToc entries={toc} className="lg:sticky lg:top-28 lg:self-start" />}
                <div className="min-w-0 max-w-3xl">
                    <Blocks blocks={blocks} />
                </div>
            </Container>
        </>
    );
}
