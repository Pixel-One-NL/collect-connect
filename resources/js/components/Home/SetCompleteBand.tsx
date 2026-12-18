import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import Container from '@/components/Container';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import Mascot from '@/components/UI/Mascot';
import Steps from '@/components/UI/Steps';
import sets from '@/routes/sets';

/** Yellow band: find your set and complete it. The mascot stands on the band's bottom edge. */
export default function SetCompleteBand() {
    const [query, setQuery] = useState('');

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get(sets.index.url({ query: query.trim() === '' ? {} : { q: query.trim() } }));
    };

    return (
        <section id="set-compleet" aria-labelledby="set-complete-title" className="scroll-mt-24 overflow-hidden bg-yellow py-14">
            <Container className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.1fr)_auto_minmax(0,1fr)]">
                <div>
                    <p className="eyebrow mb-2 text-ink">Set compleet maken</p>
                    <h2 id="set-complete-title" className="text-h2 text-ink sm:text-h1">
                        Oude set van zolder gehaald? Maak ’m weer compleet.
                    </h2>
                    <p className="mt-3 text-body-lg text-ink/80">Vul je setnummer in en zie meteen welke onderdelen en minifiguren uit die set wij op voorraad hebben.</p>
                    <form role="search" onSubmit={submit} className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row">
                        <Input
                            type="search"
                            label="Setnummer of setnaam"
                            hideLabel
                            size="lg"
                            placeholder="Setnummer of naam, bijv. 10497"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            className="flex-1"
                            inputClassName="border-transparent"
                        />
                        <Button type="submit" size="lg" variant="dark">
                            Zoek set
                        </Button>
                    </form>
                </div>
                <Mascot name="monteur" width={548} height={561} decorative className="order-first mx-auto w-36 lg:order-none lg:-mb-14 lg:w-64 lg:self-end" />
                <Steps
                    look="card"
                    items={[
                        { title: 'Zoek je set', text: 'Het setnummer staat op de doos en in het bouwboekje.' },
                        { title: 'Bekijk wat er bij hoort', text: 'Per onderdeel zie je kleur, prijs en voorraad.' },
                        { title: 'Bestel alleen wat je mist', text: 'Geen hele set nodig: je betaalt per steentje.' },
                    ]}
                />
            </Container>
        </section>
    );
}
