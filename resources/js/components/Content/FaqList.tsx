import Accordion from '@/components/UI/Accordion';

export type FaqItem = { id: number; question: string; answer: string; category: string | null };

const answerClasses = 'text-body text-text [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5';

/** FAQ accordion; answers are HTML sanitised by the server. */
export default function FaqList({ faqs, headingLevel = 'h3' }: { faqs: FaqItem[]; headingLevel?: 'h2' | 'h3' | 'h4' }) {
    return (
        <Accordion
            multiple={false}
            headingLevel={headingLevel}
            items={faqs.map((faq) => ({
                value: String(faq.id),
                title: faq.question,
                content: <div className={answerClasses} dangerouslySetInnerHTML={{ __html: faq.answer }} />,
            }))}
        />
    );
}
