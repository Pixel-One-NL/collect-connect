import Container from '@/components/Container';

const BLOCKS = [
    {
        title: 'LEGO® onderdelen kopen',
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

/** Descriptive copy for search engines and new visitors. */
export default function SeoSection() {
    return (
        <section aria-label="Over Collect2Connect" className="border-t border-line py-14">
            <Container className="grid gap-8 md:grid-cols-2 md:gap-x-12">
                {BLOCKS.map((block) => (
                    <div key={block.title}>
                        <h2 className="mb-2 text-h3 text-ink">{block.title}</h2>
                        <p className="text-body text-text">{block.body}</p>
                    </div>
                ))}
            </Container>
        </section>
    );
}
