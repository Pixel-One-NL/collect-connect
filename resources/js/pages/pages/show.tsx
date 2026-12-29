import PageHeader from '@/components/Layout/PageHeader';
import Container from '@/components/Container';
import Blocks, { type CmsBlock } from '@/components/Content/Blocks';
import PageToc, { type TocEntry } from '@/components/Content/PageToc';
import { cn } from '@/lib/cn';
import { home } from '@/routes';

type Page = { title: string; slug: string; meta_title: string | null; meta_description: string | null; blocks: CmsBlock[] | null };

export default function CmsPage({ page, toc }: { page: Page; toc: TocEntry[] }) {
    const blocks = page.blocks ?? [];
    const withToc = blocks.some((block) => block.type === 'toc') && toc.length > 0;

    return (
        <>
            <PageHeader
                breadcrumbs={[{ label: 'Home', href: home.url() }, { label: page.title }]}
                title={page.title}
            />
            <Container className={cn('py-10', withToc ? 'grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12' : 'max-w-4xl')}>
                {withToc && <PageToc entries={toc} className="lg:sticky lg:top-28 lg:self-start" />}
                <div className="min-w-0 max-w-3xl">
                    <Blocks blocks={blocks} />
                </div>
            </Container>
        </>
    );
}
