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
        <section id="set-compleet" aria-labelledby="set-complete-title" className="scroll-mt-32 bg-yellow">
            <Container className="flex items-end justify-between gap-x-10">
                <div className="min-w-0 max-w-3xl flex-1 py-12 lg:py-16">
                    <h2 id="set-complete-title" className="text-h1 text-balance text-ink">
                        Oude set van zolder gehaald? Maak ’m weer compleet.
                    </h2>
                    <p className="mt-2 max-w-xl text-body-lg text-ink">Vul je setnummer in en zie meteen welke onderdelen en minifiguren uit die set wij op voorraad hebben.</p>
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
                            inputClassName="border-ink"
                        />
                        <Button type="submit" size="lg" variant="dark">
                            Zoek set
                        </Button>
                    </form>
                    <Steps
                        className="mt-10 sm:grid sm:grid-cols-3 sm:gap-6"
                        items={[
                            { title: 'Zoek je set', text: 'Het setnummer staat op de doos en in het bouwboekje.' },
                            { title: 'Bekijk wat er bij hoort', text: 'Per onderdeel zie je kleur, prijs en voorraad.' },
                            { title: 'Bestel alleen wat je mist', text: 'Geen hele set nodig: je betaalt per steentje.' },
                        ]}
                    />
                </div>
                <Mascot name="monteur" width={548} height={561} decorative className="hidden w-64 shrink-0 md:block lg:-mt-20 lg:w-[26rem]" />
            </Container>
        </section>
    );
}
