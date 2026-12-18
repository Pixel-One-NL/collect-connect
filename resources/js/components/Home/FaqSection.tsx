import Container from '@/components/Container';
import FaqList from '@/components/Content/FaqList';
import { LinkArrow } from '@/components/UI/SectionHeading';
import { contact } from '@/routes';

import type { HomeFaq } from './types';

/** Featured FAQs (managed in Filament) with a contact call to action. */
export default function FaqSection({ faqs }: { faqs: HomeFaq[] }) {
    if (faqs.length === 0) {
        return null;
    }

    return (
        <section id="veelgestelde-vragen" aria-labelledby="faq-title" className="scroll-mt-24 pt-14 pb-10">
            <Container className="grid items-start gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
                <div className="flex flex-col items-start">
                    <p className="eyebrow mb-1 text-primary">Vragen</p>
                    <h2 id="faq-title" className="text-h2 text-ink">
                        Veelgestelde vragen
                    </h2>
                    <p className="mt-1 mb-4 text-body-lg text-muted">Staat je vraag er niet bij? We helpen je graag verder.</p>
                    <LinkArrow href={contact.url()}>Neem contact op</LinkArrow>
                </div>
                <FaqList faqs={faqs} defaultOpenFirst />
            </Container>
        </section>
    );
}
