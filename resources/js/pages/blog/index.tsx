import { Head } from '@inertiajs/react';

import ArticleCard from '@/components/Blog/ArticleCard';
import Container from '@/components/Container';
import { NewsletterForm } from '@/components/Home/NewsletterForm';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Chip from '@/components/UI/Chip';
import EmptyState from '@/components/UI/EmptyState';
import Pagination from '@/components/UI/Pagination';
import { home } from '@/routes';
import blog from '@/routes/blog';
import type { Article, Paginated } from '@/types';

type Props = {
    articles: Paginated<Article>;
    categories: { name: string; slug: string; count: number }[];
    activeCategory: string | null;
};

export default function BlogIndex({ articles, categories, activeCategory }: Props) {
    const items = articles.data;
    const showFeatured = articles.meta.current_page === 1 && activeCategory === null;
    const featured = showFeatured ? (items[0] ?? null) : null;
    const rest = featured ? items.slice(1) : items;
    const activeName = categories.find((category) => category.slug === activeCategory)?.name;

    return (
        <>
            <Head title={activeName ? `Blog: ${activeName}` : 'Blog'} />
            <section className="bg-tint">
                <Container className="pb-8 pt-4">
                    <Breadcrumbs items={[{ label: 'Home', href: home.url() }, { label: 'Blog', href: activeName ? blog.index.url() : undefined }, ...(activeName ? [{ label: activeName }] : [])]} />
                    <h1 className="mt-4 text-h1 text-ink max-sm:text-h2">Nieuws, tips en inspiratie</h1>
                    <p className="mt-2 max-w-2xl text-body-lg text-text">Verhalen over bouwen, verzamelen en de nieuwste vondsten uit onze collectie.</p>
                    {categories.length > 0 && (
                        <nav aria-label="Blogcategorieën" className="mt-5">
                            <ul className="flex flex-wrap gap-2">
                                <li>
                                    <Chip href={blog.index.url()} active={activeCategory === null}>
                                        Alles
                                    </Chip>
                                </li>
                                {categories.map((category) => (
                                    <li key={category.slug}>
                                        <Chip href={blog.index.url({ query: { categorie: category.slug } })} active={category.slug === activeCategory}>
                                            {category.name} <span className="text-muted">{category.count}</span>
                                        </Chip>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}
                </Container>
            </section>

            <Container className="flex flex-col gap-10 py-10">
                {items.length === 0 && <EmptyState mascot="ontdekker" title="Nog geen artikelen" text="Kom snel terug voor nieuwe verhalen." />}
                {featured && <ArticleCard article={featured} featured />}
                {rest.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {rest.map((article) => (
                            <ArticleCard key={article.id} article={article} />
                        ))}
                    </div>
                )}
                <Pagination pagination={articles} label="Blog paginering" />

                <section aria-labelledby="blog-newsletter" className="flex flex-col items-start justify-between gap-4 rounded-xl bg-tint p-6 lg:flex-row lg:items-center lg:p-8">
                    <div>
                        <h2 id="blog-newsletter" className="text-h3 text-ink">
                            Nieuwe artikelen in je mail
                        </h2>
                        <p className="text-body text-text">Bouwtips, nieuwe onderdelen en aanbiedingen. Hooguit één keer per maand.</p>
                    </div>
                    <NewsletterForm source="blog" />
                </section>
            </Container>
        </>
    );
}
