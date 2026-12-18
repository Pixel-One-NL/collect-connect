import Accordion from '@/components/UI/Accordion';

export type FaqItem = { id: number; question: string; answer: string; category: string | null };

const answerClasses = 'text-body text-muted [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5';

/** FAQ accordion; answers are HTML sanitised by the server. */
export default function FaqList({ faqs, headingLevel = 'h3', defaultOpenFirst = false }: { faqs: FaqItem[]; headingLevel?: 'h2' | 'h3' | 'h4'; defaultOpenFirst?: boolean }) {
    return (
        <Accordion
            look="line"
            multiple={false}
            defaultValue={defaultOpenFirst && faqs[0] ? [String(faqs[0].id)] : undefined}
            headingLevel={headingLevel}
            items={faqs.map((faq) => ({
                value: String(faq.id),
                title: faq.question,
                content: <div className={answerClasses} dangerouslySetInnerHTML={{ __html: faq.answer }} />,
            }))}
        />
    );
}
