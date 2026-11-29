import { Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight';

import { cn } from '@/lib/cn';
import type { Article } from '@/types';

import ArticleCover from './ArticleCover';
import ArticleMeta from './ArticleMeta';

/** Blog card; `featured` is the large side-by-side variant. */
export default function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
    return (
        <article
            className={cn(
                'group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-card transition-[box-shadow,transform,border-color] duration-(--duration-base) hover:-translate-y-0.5 hover:border-tint-line hover:shadow-raised',
                featured && 'lg:grid lg:grid-cols-5',
            )}
        >
            <ArticleCover image={article.image} alt="" zoomOnHover loading={featured ? 'eager' : 'lazy'} className={featured ? 'aspect-video lg:col-span-3 lg:aspect-auto lg:min-h-80' : 'aspect-video'} />
            <div className={cn('flex flex-1 flex-col gap-2', featured ? 'p-6 lg:col-span-2 lg:justify-center lg:p-8' : 'p-5')}>
                {featured && <p className="eyebrow text-primary">Nieuwste artikel</p>}
                <ArticleMeta article={article} />
                <h2 className={cn('text-ink transition-colors duration-(--duration-fast) group-hover:text-primary', featured ? 'text-h2' : 'text-h4')}>
                    <Link href={article.url} className="after:absolute after:inset-0 after:content-['']">
                        {article.title}
                    </Link>
                </h2>
                {article.excerpt && <p className={cn('text-body text-text', featured ? 'line-clamp-4' : 'line-clamp-3')}>{article.excerpt}</p>}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-caption font-semibold text-primary">
                    Lees verder
                    <ArrowRightIcon size={14} aria-hidden="true" className="transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" />
                </span>
            </div>
        </article>
    );
}
