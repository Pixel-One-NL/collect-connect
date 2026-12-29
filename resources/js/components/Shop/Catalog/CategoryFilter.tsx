import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight';

import CategoryMark from '@/components/UI/CategoryMark';
import Checkbox from '@/components/UI/Checkbox';
import CheckboxGroup from '@/components/UI/CheckboxGroup';
import { formatNumber } from '@/lib/format';

import { currentGroup, type CategoryFacet, type FilterProps } from './types';

const rowClasses = 'flex w-full cursor-pointer items-center rounded-sm text-left text-body outline-none focus-visible:outline-2 focus-visible:outline-primary';

/** First the groups; inside a group, the categories to tick. */
export default function CategoryFilter({ options, active, onChange }: FilterProps) {
    const group = currentGroup(options, active);

    const list = (items: CategoryFacet[]) => (
        <CheckboxGroup value={active.categories.map(String)} onValueChange={(values) => onChange({ categories: values.map(Number) })} aria-label="Categorie">
            {items.map((category) => (
                <Checkbox key={category.id} value={String(category.id)} label={category.name} count={formatNumber(category.count)} className="py-0.5" />
            ))}
        </CheckboxGroup>
    );

    if (group) {
        return (
            <div>
                <button type="button" onClick={() => onChange({ group: null, categories: [] })} className={`${rowClasses} min-h-8 gap-2 font-semibold text-primary hover:text-primary-hover hover:underline`}>
                    <ArrowLeftIcon size={16} aria-hidden="true" />
                    Alle soorten
                </button>
                <p className="mb-2 mt-2 flex items-center gap-2.5 font-semibold text-ink">
                    <CategoryMark color={group.color} />
                    {group.name}
                </p>
                {list(options.categories.filter((category) => category.group_id === group.id))}
            </div>
        );
    }

    const groups = options.groups
        .map((item) => ({ ...item, count: options.categories.reduce((sum, category) => sum + (category.group_id === item.id ? category.count : 0), 0) }))
        .filter((item) => item.count > 0);
    // Categories without a group, and ticked ones spread over several groups.
    const loose = options.categories.filter((category) => active.categories.includes(category.id) || !options.groups.some((item) => item.id === category.group_id));

    return (
        <div className="flex flex-col gap-3">
            {groups.length > 0 && (
                <ul>
                    {groups.map((item) => (
                        <li key={item.id}>
                            <button type="button" onClick={() => onChange({ group: item.slug, categories: [] })} className={`${rowClasses} group min-h-9 gap-2.5 text-ink hover:text-primary`}>
                                <CategoryMark color={item.color} />
                                <span className="min-w-0 flex-1">{item.name}</span>
                                <span className="text-caption tabular-nums text-muted">{formatNumber(item.count)}</span>
                                <CaretRightIcon size={14} className="shrink-0 text-muted group-hover:text-primary" aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {loose.length > 0 && list(loose)}
        </div>
    );
}
