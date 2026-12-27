<?php

declare(strict_types=1);

/**
 * Questions per category. "replaces" is an earlier demo answer that may be overwritten; any other
 * existing answer is editorial and stays.
 */
return [
    ['name' => 'Bestellen', 'slug' => 'bestellen', 'faqs' => [
        [
            'question' => 'Zijn het originele LEGO® onderdelen?',
            'answer' => '<p>Ja. We verkopen alleen originele, nieuwe LEGO® onderdelen en minifiguren.</p>',
            'featured' => true,
        ],
        [
            'question' => 'Waar vind ik het onderdeelnummer?',
            'answer' => '<p>Het nummer staat in reliëf op het steentje, vaak aan de onderkant. Je vindt het ook achterin de bouwinstructie.</p>',
            'featured' => true,
        ],
    ]],
    ['name' => 'Betalen', 'slug' => 'betalen', 'faqs' => [
        [
            'question' => 'Hoe kan ik betalen?',
            'answer' => '<p>Met iDEAL (Nederland), Bancontact (België) of creditcard. Je betaalt niets extra voor een betaalmethode.</p>',
            'featured' => true,
        ],
        [
            'question' => 'Wanneer wordt het bedrag afgeschreven?',
            'answer' => '<p>Direct als je bestelt. Lukt de betaling niet, dan betaal je niets en kun je het opnieuw proberen zolang we je bestelling vasthouden. Daarna vervalt de bestelling.</p>',
        ],
        [
            'question' => 'Is betalen veilig?',
            'answer' => '<p>Ja. Je betaalt op de beveiligde betaalpagina van Stripe. Wij zien je volledige kaart- of rekeninggegevens niet.</p>',
        ],
        [
            'question' => 'Krijg ik een factuur?',
            'answer' => '<p>Na je betaling krijg je een bevestiging per e-mail met een overzicht van je bestelling. Heb je een btw-factuur nodig, vraag die dan aan via het <a href="/contact?onderwerp=bestelling">contactformulier</a> en noem je bestelnummer.</p>',
        ],
    ]],
    ['name' => 'Verzenden', 'slug' => 'verzenden', 'faqs' => [
        [
            'question' => 'Hoe snel wordt mijn bestelling verzonden?',
            'answer' => '<p>{{shop.same_day}}</p><p>Je ontvangt je bestelling uiterlijk 30 dagen nadat je die hebt geplaatst. De status bekijk je bij <a href="/klantenservice#bestelling-volgen">Bestelling volgen</a>.</p>',
            'replaces' => '<p>Bestellingen die op werkdagen voor de cut-off binnenkomen, versturen we dezelfde dag.</p>',
            'featured' => true,
        ],
        [
            'question' => 'Naar welke landen verzenden jullie?',
            'answer' => '<p>We verzenden naar Nederland en België. De kosten staan op de pagina <a href="/pages/verzending">Verzending</a>.</p>',
            'replaces' => '<p>We verzenden naar Nederland en België.</p>',
            'featured' => true,
        ],
    ]],
    ['name' => 'Retouren', 'slug' => 'retouren', 'faqs' => [
        [
            'question' => 'Kan ik mijn bestelling retourneren?',
            'answer' => '<p>Ja. Je kunt je bestelling herroepen tot en met {{shop.return_days}} dagen na de dag waarop je die hebt ontvangen. Je hoeft geen reden te geven. Meld het via <a href="/herroepen">Hier de overeenkomst ontbinden</a> en stuur de artikelen daarna binnen 14 dagen terug. De retourkosten betaal je zelf. Lees meer op <a href="/pages/retourneren">Retourneren &amp; herroepen</a>.</p>',
            'replaces' => '<p>Ja, binnen de bedenktijd. Neem contact op en we regelen het.</p>',
            'featured' => true,
        ],
    ]],
];
