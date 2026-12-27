<?php

declare(strict_types=1);

return [
    'title' => 'Privacyverklaring',
    'meta_description' => 'Welke persoonsgegevens we gebruiken, waarom, met wie we ze delen en welke rechten je hebt.',
    'legal' => true,
    'blocks' => [
        ['type' => 'toc', 'data' => ['enabled' => true]],
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p>Hier lees je welke persoonsgegevens we gebruiken als je {{shop.name}} bezoekt of iets bestelt, en waarom.</p>
            <p>Laatst bijgewerkt: {{page.updated_at}}</p>
            <h2>1. Wie verantwoordelijk is</h2>
            <p>Verantwoordelijk voor de verwerking van je gegevens is:</p>
            <p>{{shop.details}}</p>
            <p>Voor vragen over je privacy bereik je ons via {{shop.contact}}.</p>
            <h2>2. Welke gegevens we gebruiken en waarom</h2>
            <h3>Bestellen, betalen en bezorgen</h3>
            <p>Je naam, e-mailadres, adres en eventueel je telefoonnummer, bedrijfsnaam, btw-nummer en opmerking, plus wat je hebt besteld, de status van je betaling en de verzendgegevens. We hebben dit nodig om de koopovereenkomst uit te voeren. Zonder de verplichte gegevens kunnen we je bestelling niet leveren.</p>
            <p>De gegevens in onze administratie bewaren we omdat de belastingwet dat verplicht.</p>
            <h3>Je account</h3>
            <p>Je naam, e-mailadres, versleutelde wachtwoord, adressen, voorkeuren en bestellingen. We gebruiken die om je account te laten werken (uitvoering van de overeenkomst). Een account is niet verplicht: je kunt ook als gast bestellen.</p>
            <h3>Herroeping en retouren</h3>
            <p>Je naam, e-mailadres, bestelnummer, wat je terugstuurt en het tijdstip van je melding. We hebben dit nodig om aan onze wettelijke plichten te voldoen en je terug te betalen.</p>
            <h3>Contact</h3>
            <p>Je naam, e-mailadres, eventueel je bestelnummer, en je bericht. We gebruiken die om je te antwoorden, op basis van de toestemming die je bij het contactformulier geeft. Gaat je vraag over een bestelling, dan is het nodig om de overeenkomst uit te voeren.</p>
            <h3>Nieuwsbrief</h3>
            <p>Je e-mailadres en waar je je hebt aangemeld. We sturen de nieuwsbrief alleen met je toestemming. Je kunt je altijd weer <a href="/nieuwsbrief/afmelden">afmelden</a>.</p>
            <h3>Bericht als iets weer op voorraad is</h3>
            <p>Je e-mailadres en het artikel. We gebruiken die alleen voor het bericht waar je zelf om hebt gevraagd, met jouw toestemming.</p>
            <h3>Een veilige en werkende website</h3>
            <p>Je IP-adres, gegevens over je browser, je sessie en technische foutmeldingen. We hebben er een gerechtvaardigd belang bij om de website te laten werken, fouten op te lossen en misbruik tegen te gaan.</p>
            <p>We nemen geen besluiten over je die volledig automatisch zijn en gevolgen voor je hebben, en we volgen je niet voor reclame.</p>
            <h2>3. Met wie we gegevens delen</h2>
            <p>We verkopen je gegevens nooit. We delen ze alleen als dat nodig is, met:</p>
            <ul>
            <li><strong>Stripe</strong>, voor de betaling. Je vult je betaalgegevens in op de betaalpagina van Stripe. Wij zien je volledige kaart- of rekeninggegevens niet. Stripe gebruikt gegevens ook zelf, bijvoorbeeld om fraude te voorkomen. Lees daarvoor de <a href="https://stripe.com/nl/privacy">privacyverklaring van Stripe</a>;</li>
            <li><strong>Bricqer</strong>, het systeem waarmee we onze voorraad en bestellingen beheren. Daarin kunnen je naam, adres, contactgegevens en bestelling staan;</li>
            <li><strong>PostNL</strong>, voor de bezorging;</li>
            <li><strong>Cloudflare</strong>, dat de afbeeldingen op de website levert. Cloudflare ontvangt daarbij je IP-adres;</li>
            <li><strong>Sentry</strong>, dat ons technische foutmeldingen stuurt. Wat je in formulieren invult, sturen we daarbij niet mee;</li>
            <li>onze hostingpartij en onze e-maildienst, die de website en onze e-mails technisch verzorgen;</li>
            <li>de overheid, als de wet ons daartoe verplicht.</li>
            </ul>
            <p>Met partijen die in onze opdracht gegevens verwerken, leggen we de afspraken vast in een verwerkersovereenkomst.</p>
            <h2>4. Gegevens buiten Europa</h2>
            <p>Stripe, Cloudflare en Sentry horen bij Amerikaanse bedrijven. Daardoor kunnen gegevens buiten de Europese Economische Ruimte terechtkomen. Dat mag alleen met passende bescherming: een adequaatheidsbesluit van de Europese Commissie of de standaardcontractbepalingen van de Commissie. Wil je daar meer over weten, neem dan contact met ons op.</p>
            <h2>5. Hoe lang we gegevens bewaren</h2>
            <ul>
            <li><strong>Bestellingen, betalingen en facturen:</strong> 7 jaar, omdat de belastingwet dat verplicht.</li>
            <li><strong>Je account:</strong> zolang je account bestaat. Je kunt ons vragen om het te verwijderen.</li>
            <li><strong>Herroepingen:</strong> zolang dat nodig is om je melding af te handelen en te kunnen aantonen. Wat bij onze administratie hoort, bewaren we 7 jaar.</li>
            <li><strong>Contactberichten:</strong> zolang dat nodig is om je vraag of klacht af te handelen.</li>
            <li><strong>Nieuwsbrief:</strong> tot je je afmeldt. Daarna bewaren we alleen dat je je hebt afgemeld, zodat we je niet per ongeluk toch mailen.</li>
            <li><strong>Voorraadberichten:</strong> tot we je het bericht hebben gestuurd, en daarna niet langer dan nodig.</li>
            <li><strong>Technische gegevens:</strong> niet langer dan nodig is voor de beveiliging en het oplossen van fouten.</li>
            </ul>
            <h2>6. Jouw rechten</h2>
            <p>Je mag je gegevens inzien, laten verbeteren, laten verwijderen of laten overdragen. Ook mag je ons vragen om minder met je gegevens te doen, of bezwaar maken als we ze gebruiken op basis van ons gerechtvaardigd belang. Heb je toestemming gegeven, dan kun je die altijd weer intrekken. Wat we daarvoor al hadden gedaan, blijft geldig.</p>
            <p>Stuur je verzoek via {{shop.contact}}. Je krijgt binnen een maand antwoord. We kunnen je vragen om te laten zien dat jij het bent.</p>
            <p>Heb je een klacht over hoe we met je gegevens omgaan, dan lossen we die graag samen op. Je kunt ook altijd terecht bij de <a href="https://www.autoriteitpersoonsgegevens.nl">Autoriteit Persoonsgegevens</a>. Woon je in België, dan kan dat bij de <a href="https://www.gegevensbeschermingsautoriteit.be">Gegevensbeschermingsautoriteit</a>.</p>
            <h2>7. Beveiliging</h2>
            <p>We nemen passende maatregelen om je gegevens te beschermen. Zo versleutelen we wachtwoorden, en alleen mensen die het voor hun werk nodig hebben, kunnen bij klantgegevens.</p>
            <h2>8. Jonger dan 16</h2>
            <p>Ben je jonger dan 16 jaar? Vraag dan je ouder of voogd om toestemming voordat je gegevens met ons deelt.</p>
            <h2>9. Cookies en wijzigingen</h2>
            <p>Op de pagina <a href="/pages/cookies">Cookies</a> lees je welke cookies we gebruiken. Verandert er iets in hoe we met gegevens omgaan, dan passen we deze pagina aan.</p>
            HTML]],
    ],
];
