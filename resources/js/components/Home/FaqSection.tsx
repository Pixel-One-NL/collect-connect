import Container from '@/components/Container';
import FaqList from '@/components/Content/FaqList';
import Button from '@/components/UI/Button';
import Mascot from '@/components/UI/Mascot';
import { contact } from '@/routes';

import type { HomeFaq } from './types';

/** Featured FAQs (managed in Filament) with a contact call to action. */
export default function FaqSection({ faqs }: { faqs: HomeFaq[] }) {
    if (faqs.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="faq-title" className="py-14">
            <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
                <div className="flex flex-col items-start gap-3">
                    <p className="eyebrow text-primary">Vragen</p>
                    <h2 id="faq-title" className="text-h2 text-ink">
                        Veelgestelde vragen
                    </h2>
                    <p className="text-body-lg text-text">Staat je vraag er niet tussen? We helpen je graag verder.</p>
                    <Button as="link" href={contact.url()} variant="secondary">
                        Neem contact op
                    </Button>
                    <Mascot name="ontdekker" width={200} height={200} decorative className="mt-4 hidden w-40 lg:block" />
                </div>
                <FaqList faqs={faqs} />
            </Container>
        </section>
    );
}
