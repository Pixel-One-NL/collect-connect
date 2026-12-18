import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown';
import { MinusIcon } from '@phosphor-icons/react/dist/csr/Minus';
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type AccordionItem = {
    value: string;
    title: ReactNode;
    /** Shown muted after the title, e.g. a count. */
    meta?: ReactNode;
    content: ReactNode;
    id?: string;
};

export type AccordionProps = {
    items: AccordionItem[];
    defaultValue?: string[];
    value?: string[];
    onValueChange?: (value: string[]) => void;
    multiple?: boolean;
    /** `card` = bordered list, `line` = ruled list with a +/− toggle (FAQ), `plain` = compact (filters, footer). */
    look?: 'card' | 'line' | 'plain';
    headingLevel?: 'h2' | 'h3' | 'h4';
    className?: string;
};

/** Collapsible sections (FAQ, filter groups, footer columns on mobile). */
export default function Accordion({
    items,
    defaultValue,
    value,
    onValueChange,
    multiple = true,
    look = 'card',
    headingLevel = 'h3',
    className,
}: AccordionProps) {
    const card = look === 'card';
    const line = look === 'line';
    const Heading = headingLevel;

    return (
        <BaseAccordion.Root
            defaultValue={defaultValue}
            value={value}
            onValueChange={(next) => onValueChange?.(next as string[])}
            multiple={multiple}
            className={cn(card ? 'divide-y divide-line rounded-lg border border-line bg-surface' : 'flex flex-col', line && 'border-t border-line', className)}
        >
            {items.map((item) => (
                <BaseAccordion.Item key={item.value} value={item.value} id={item.id} className={cn(!card && 'border-b border-line', look === 'plain' && 'last:border-b-0')}>
                    <BaseAccordion.Header render={<Heading />} className="m-0">
                        <BaseAccordion.Trigger
                            className={cn(
                                'group flex w-full cursor-pointer items-center gap-3 text-left font-semibold text-ink outline-none',
                                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
                                card && 'px-4 py-3.5 text-body-lg hover:bg-surface-soft',
                                line && 'gap-6 py-4 text-body-lg hover:text-primary',
                                look === 'plain' && 'py-3 text-body',
                            )}
                        >
                            <span className="min-w-0 flex-1">{item.title}</span>
                            {item.meta && <span className="text-caption font-normal text-muted">{item.meta}</span>}
                            {line ? (
                                <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-primary">
                                    <PlusIcon size={14} weight="bold" className="group-data-panel-open:hidden" />
                                    <MinusIcon size={14} weight="bold" className="hidden group-data-panel-open:block" />
                                </span>
                            ) : (
                                <CaretDownIcon size={16} className="shrink-0 text-muted transition-transform duration-(--duration-base) group-data-panel-open:rotate-180" aria-hidden="true" />
                            )}
                        </BaseAccordion.Trigger>
                    </BaseAccordion.Header>
                    <BaseAccordion.Panel
                        className={cn(
                            'h-(--accordion-panel-height) overflow-hidden transition-[height,opacity] duration-(--duration-base)',
                            'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0',
                        )}
                    >
                        <div className={cn('text-body text-text', card && 'px-4 pb-4', line && 'pr-12 pb-5', look === 'plain' && 'pb-3')}>{item.content}</div>
                    </BaseAccordion.Panel>
                </BaseAccordion.Item>
            ))}
        </BaseAccordion.Root>
    );
}
