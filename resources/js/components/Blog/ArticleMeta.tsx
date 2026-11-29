import { ClockIcon } from '@phosphor-icons/react/dist/csr/Clock';

import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import type { Article } from '@/types';

/** Category · date · reading time. */
export default function ArticleMeta({ article, className }: { article: Article; className?: string }) {
    return (
        <p className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-muted', className)}>
            {article.category && <span className="font-semibold text-primary">{article.category.name}</span>}
            {article.category && article.published_at && <span aria-hidden="true">·</span>}
            {article.published_at && <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
                <ClockIcon size={14} aria-hidden="true" />
                {article.reading_time} min lezen
            </span>
        </p>
    );
}
