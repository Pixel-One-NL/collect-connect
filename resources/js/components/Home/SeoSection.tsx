import Container from '@/components/Container';

const BLOCKS = [
    {
        title: 'LEGO® onderdelen los kopen',
        body: 'Bij Collect2Connect vind je losse LEGO® steentjes in honderden kleuren en vormen. Zoek op naam, kleur of onderdeelnummer en bestel precies de stenen die je mist voor jouw project.',
    },
    {
        title: 'Minifiguren en accessoires',
        body: 'Vind personages voor jouw collectie. Bekijk per minifiguur de beschikbare informatie, prijs en voorraad.',
    },
    {
        title: 'Verzending van jouw bestelling',
        body: 'De beschikbare verzendmethoden en kosten verschijnen bij het afrekenen, op basis van je adres en bestelling.',
    },
    {
        title: 'Bouw jouw set weer compleet',
        body: 'Zoek jouw LEGO® set en ontdek welke bijbehorende onderdelen en minifiguren beschikbaar zijn.',
    },
];

/** Descriptive copy for search engines and new visitors, lined up under the FAQ list. */
export default function SeoSection() {
    return (
        <section aria-label="Over Collect2Connect" className="pb-14">
            <Container className="grid gap-x-16 lg:grid-cols-[1fr_2fr]">
                <div className="hidden lg:block" />
                <div className="grid gap-x-10 gap-y-6 border-t border-line pt-10 sm:grid-cols-2">
                    {BLOCKS.map((block) => (
                        <div key={block.title}>
                            <h2 className="mb-2 text-h4 text-ink">{block.title}</h2>
                            <p className="text-body text-muted">{block.body}</p>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
