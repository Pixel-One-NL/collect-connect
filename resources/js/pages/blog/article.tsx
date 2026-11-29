import { Head } from '@inertiajs/react';

import ArticleCard from '@/components/Blog/ArticleCard';
import ArticleCover from '@/components/Blog/ArticleCover';
import ArticleMeta from '@/components/Blog/ArticleMeta';
import ShareButtons from '@/components/Blog/ShareButtons';
import Container from '@/components/Container';
import PageToc from '@/components/Content/PageToc';
import { richTextClasses } from '@/components/Content/richText';
import { NewsletterForm } from '@/components/Home/NewsletterForm';
import ProductCard from '@/components/Shop/Products/ProductCard';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Card from '@/components/UI/Card';
import { home } from '@/routes';
import blog from '@/routes/blog';
import type { Article, Product } from '@/types';

type Props = {
    article: { data: Article } | Article;
    related: { data: Article[] } | Article[];
    products: { data: Product[] } | Product[];
};

const unwrap = <T,>(value: { data: T } | T): T => (value && typeof value === 'object' && 'data' in value ? (value as { data: T }).data : (value as T));

export default function ArticlePage(props: Props) {
    const article = unwrap(props.article);
    const related = unwrap(props.related);
    const products = unwrap(props.products);
    const toc = article.toc ?? [];

    return (
        <>
            <Head title={article.meta_title || article.title}>
                <meta name="description" content={article.meta_description || article.excerpt || ''} />
                {article.image && <meta property="og:image" content={article.image} />}
            </Head>

            <Container className="pb-6 pt-4">
                <Breadcrumbs
                    items={[
                        { label: 'Home', href: home.url() },
                        { label: 'Blog', href: blog.index.url() },
                        ...(article.category ? [{ label: article.category.name, href: blog.index.url({ query: { categorie: article.category.slug } }) }] : []),
                    ]}
                />
                <header className="mx-auto mt-6 flex max-w-3xl flex-col gap-3">
                    <ArticleMeta article={article} />
                    <h1 className="text-display text-ink max-sm:text-h1">{article.title}</h1>
                    {article.author && (
                        <p className="text-body text-text">
                            Door <span className="font-semibold text-ink">{article.author.name}</span>
                            {article.author.role ? `, ${article.author.role}` : ''}
                        </p>
                    )}
                </header>
                {article.image && <ArticleCover image={article.image} alt="" loading="eager" className="mt-8 aspect-[2/1] rounded-xl shadow-card" />}
            </Container>

            <Container className="grid gap-8 pb-12 lg:grid-cols-[220px_minmax(0,1fr)_220px] lg:gap-12">
                <PageToc entries={toc} className="lg:sticky lg:top-28 lg:self-start" />
                <div className="min-w-0 lg:col-start-2">
                    <article className={richTextClasses} dangerouslySetInnerHTML={{ __html: article.content ?? '' }} />

                    {products.length > 0 && (
                        <section aria-labelledby="article-products" className="mt-12 flex flex-col gap-4">
                            <h2 id="article-products" className="text-h2 text-ink">
                                Onderdelen uit dit artikel
                            </h2>
                            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="mt-10 flex flex-col gap-6 border-t border-line pt-6">
                        <ShareButtons title={article.title} url={article.url} />
                        {article.author && (
                            <Card padded className="flex items-center gap-4">
                                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-tint text-h3 font-bold text-primary">
                                    {article.author.name.charAt(0)}
                                </span>
                                <div>
                                    <p className="text-h4 text-ink">{article.author.name}</p>
                                    {article.author.role && <p className="text-body text-muted">{article.author.role}</p>}
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
                <aside className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start" aria-labelledby="article-newsletter">
                    <h2 id="article-newsletter" className="text-h4 text-ink">
                        Meer van dit?
                    </h2>
                    <p className="text-body text-text">Nieuwe artikelen en bouwtips in je mail.</p>
                    <NewsletterForm source="blog" stacked />
                </aside>
            </Container>

            {related.length > 0 && (
                <section aria-labelledby="related-articles" className="bg-surface-soft py-12">
                    <Container>
                        <h2 id="related-articles" className="mb-6 text-h2 text-ink">
                            Lees ook
                        </h2>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <ArticleCard key={item.id} article={item} />
                            ))}
                        </div>
                    </Container>
                </section>
            )}
        </>
    );
}
