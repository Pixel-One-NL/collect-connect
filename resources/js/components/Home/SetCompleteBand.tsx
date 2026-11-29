import { router, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import Container from '@/components/Container';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import Mascot from '@/components/UI/Mascot';
import Steps from '@/components/UI/Steps';
import sets from '@/routes/sets';

/** Yellow band: find your set and complete it. */
export default function SetCompleteBand() {
    const { shop } = usePage().props;
    const [query, setQuery] = useState('');

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get(sets.index.url({ query: query.trim() === '' ? {} : { q: query.trim() } }));
    };

    return (
        <section aria-labelledby="set-complete-title" className="bg-yellow py-14">
            <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1fr_auto]">
                <div>
                    <p className="eyebrow mb-1 text-ink">Set compleet maken</p>
                    <h2 id="set-complete-title" className="text-h2 text-ink">
                        Mist er iets in je set?
                    </h2>
                    <p className="mt-2 text-body-lg text-ink/80">Zoek je set op en zie direct welke onderdelen en minifiguren we op voorraad hebben.</p>
                    <form role="search" onSubmit={submit} className="mt-5 flex gap-2">
                        <Input
                            type="search"
                            label="Setnummer of naam"
                            hideLabel
                            size="lg"
                            placeholder="Setnummer of naam, bijv. 6080"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            className="flex-1"
                        />
                        <Button type="submit" size="lg" variant="dark">
                            Zoek set
                        </Button>
                    </form>
                </div>
                <Steps
                    items={[
                        { title: 'Zoek je set', text: 'Op nummer of naam.' },
                        { title: 'Kies wat je mist', text: 'Alle onderdelen op voorraad op een rij.' },
                        { title: 'Bouwen maar', text: shop.sameDayCutoff ? `Vóór ${shop.sameDayCutoff} besteld, vandaag verzonden.` : 'Wij pakken je bestelling snel in.' },
                    ]}
                />
                <Mascot name="monteur" width={220} height={220} decorative className="hidden w-48 lg:block" />
            </Container>
        </section>
    );
}
