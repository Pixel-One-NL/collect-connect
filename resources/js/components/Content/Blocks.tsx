import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import Steps from '@/components/UI/Steps';
import { cn } from '@/lib/cn';

import FaqList, { type FaqItem } from './FaqList';
import { richTextClasses } from './richText';

type Data = Record<string, unknown>;
export type CmsBlock = { type?: string; data?: Data; columns?: { blocks?: CmsBlock[] }[] } & Data;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
const isInternal = (url: string) => url.startsWith('/') && !url.startsWith('//');

function TableBlock({ data }: { data: Data }) {
    const headers = list<string>(data.headers);
    const rows = list<{ cells?: string[] }>(data.rows);

    return (
        <figure className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full text-left text-body">
                {text(data.caption) && <caption className="caption-bottom px-4 py-2 text-left text-caption text-muted">{text(data.caption)}</caption>}
                <thead className="bg-surface-soft text-caption font-semibold text-ink">
                    <tr>
                        {headers.map((header, index) => (
                            <th key={index} scope="col" className="px-4 py-3">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-line">
                    {rows.map((row, index) => (
                        <tr key={index}>
                            {headers.map((_, cell) => (
                                <td key={cell} className={cn('px-4 py-3 text-text', cell === 0 && 'font-semibold text-ink')}>
                                    {row.cells?.[cell] ?? ''}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </figure>
    );
}

function CalloutBlock({ data }: { data: Data }) {
    const tone = text(data.tone) === 'warning' ? 'warning' : text(data.tone) === 'success' ? 'success' : 'info';

    return (
        <Alert tone={tone} title={text(data.title) || undefined}>
            <span className="whitespace-pre-line">{text(data.text)}</span>
        </Alert>
    );
}

function StatsBlock({ data }: { data: Data }) {
    return (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {list<{ value?: string; label?: string }>(data.items).map((item, index) => (
                <div key={index} className="flex flex-col-reverse rounded-lg border border-line bg-surface p-4 shadow-card">
                    <dt className="text-caption text-muted">{item.label}</dt>
                    <dd className="text-h2 font-bold tabular-nums text-primary">{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}

function CtaBlock({ data }: { data: Data }) {
    const url = text(data.button_url);

    return (
        <section className="flex flex-col items-start gap-3 rounded-xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
                <h2 className="text-h3 text-white">{text(data.title)}</h2>
                {text(data.text) && <p className="mt-1 text-body text-on-dark-muted">{text(data.text)}</p>}
            </div>
            {url &&
                (isInternal(url) ? (
                    <Button as="link" href={url} className="shrink-0">
                        {text(data.button_label)}
                    </Button>
                ) : (
                    <Button as="a" href={url} className="shrink-0" rel="noreferrer">
                        {text(data.button_label)}
                    </Button>
                ))}
        </section>
    );
}

function TeamBlock({ data }: { data: Data }) {
    return (
        <section className="flex flex-col gap-4">
            {text(data.title) && <h2 className="text-h2 text-ink">{text(data.title)}</h2>}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list<{ name?: string; role?: string; photo?: string; bio?: string }>(data.members).map((member, index) => (
                    <li key={index} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 shadow-card">
                        {member.photo && /^https:\/\//.test(member.photo) ? (
                            <img src={member.photo} alt="" loading="lazy" width={64} height={64} className="size-16 rounded-full object-cover" />
                        ) : (
                            <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-tint text-h3 font-bold text-primary">
                                {member.name?.charAt(0)}
                            </span>
                        )}
                        <div>
                            <p className="text-h4 text-ink">{member.name}</p>
                            {member.role && <p className="text-caption text-muted">{member.role}</p>}
                        </div>
                        {member.bio && <p className="text-body text-text">{member.bio}</p>}
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** Renders one CMS block (Filament builder format `{ type, data }`). */
export function ContentBlock({ block }: { block: CmsBlock }) {
    const data = (block.data ?? block) as Data;

    switch (block.type) {
        case 'heading':
            return (
                <h2 id={text(data.id) || undefined} className="scroll-mt-28 text-h2 text-ink">
                    {text(data.text)}
                </h2>
            );
        case 'html':
            return <div className={richTextClasses} dangerouslySetInnerHTML={{ __html: text(data.html) }} />;
        case 'image':
            return /^https:\/\//i.test(text(data.src)) ? <img loading="lazy" src={text(data.src)} alt={text(data.alt)} className="max-w-full rounded-lg" /> : null;
        case 'table':
            return <TableBlock data={data} />;
        case 'callout':
            return <CalloutBlock data={data} />;
        case 'faq':
            return (
                <section className="flex flex-col gap-3">
                    {text(data.title) && <h2 className="text-h2 text-ink">{text(data.title)}</h2>}
                    <FaqList faqs={list<FaqItem>(data.faqs)} />
                </section>
            );
        case 'stats':
            return <StatsBlock data={data} />;
        case 'steps':
            return (
                <section className="flex flex-col gap-4">
                    {text(data.title) && <h2 className="text-h2 text-ink">{text(data.title)}</h2>}
                    <Steps items={list<{ title?: string; text?: string }>(data.items).map((item) => ({ title: item.title ?? '', text: item.text }))} />
                </section>
            );
        case 'cta':
            return <CtaBlock data={data} />;
        case 'team':
            return <TeamBlock data={data} />;
        case 'toc':
        case 'legacy':
            return null;
        default:
            return text(data.text) ? <p className="whitespace-pre-wrap text-body-lg text-text">{text(data.text)}</p> : null;
    }
}

const columnClasses = ['md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3', 'md:grid-cols-4'];

/** Renders a page's blocks, including legacy multi-column rows. */
export default function Blocks({ blocks }: { blocks: CmsBlock[] }) {
    return (
        <div className="flex flex-col gap-8">
            {blocks.map((block, index) =>
                block.columns ? (
                    <div key={index} className={cn('grid grid-cols-1 gap-6', columnClasses[Math.min(block.columns.length, 4) - 1] ?? columnClasses[0])}>
                        {block.columns.map((column, key) => (
                            <div key={key} className="flex flex-col gap-4">
                                {(column.blocks ?? []).map((item, itemIndex) => (
                                    <ContentBlock key={itemIndex} block={item} />
                                ))}
                            </div>
                        ))}
                    </div>
                ) : (
                    <ContentBlock key={index} block={block} />
                ),
            )}
        </div>
    );
}

