<?php

declare(strict_types=1);

return [
    'title' => 'Retourneren & herroepen',
    'meta_description' => 'Zo maak je je bestelling binnen de bedenktijd ongedaan en stuur je de artikelen terug.',
    'legal' => true,
    'blocks' => [
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p>Je hebt het wettelijke recht om je bestelling binnen {{shop.return_days}} dagen te herroepen. Dat betekent dat je de koop ongedaan maakt. Je hoeft geen reden te geven. Het mag ook voor een deel van je bestelling.</p>
            HTML]],
        ['type' => 'steps', 'data' => ['title' => 'Zo werkt het', 'items' => [
            ['title' => 'Meld je herroeping', 'text' => 'Vul je naam, e-mailadres en bestelnummer in en bevestig. Je krijgt direct een e-mail met de datum en het tijdstip.'],
            ['title' => 'Stuur de artikelen terug', 'text' => 'Doe dat binnen 14 dagen na je melding. De kosten van het terugsturen betaal je zelf. Bewaar je verzendbewijs.'],
            ['title' => 'Krijg je geld terug', 'text' => 'We betalen je binnen 14 dagen na je melding terug, met dezelfde betaalmethode als waarmee je hebt betaald.'],
        ]]],
        ['type' => 'cta', 'data' => [
            'title' => 'Bestelling herroepen?',
            'text' => 'Dat kan online, zonder account.',
            'button_label' => 'Hier de overeenkomst ontbinden',
            'button_url' => '/herroepen',
        ]],
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <h2>Hoe lang je bedenktijd hebt</h2>
            <p>De bedenktijd begint op de dag nadat je je bestelling hebt ontvangen en duurt {{shop.return_days}} dagen. Krijg je meerdere pakketten, dan telt de dag waarop je het laatste pakket hebt ontvangen. Is de laatste dag een zaterdag, zondag of feestdag, dan heb je tot en met de eerstvolgende werkdag.</p>
            <p>Je bent op tijd als je je herroeping binnen de bedenktijd verstuurt.</p>
            <h2>Liever op een andere manier?</h2>
            <p>Je kunt ook het <a href="/pages/modelformulier-herroeping">modelformulier</a> gebruiken of ons een duidelijk bericht sturen via {{shop.contact}}.</p>
            <h2>Retouradres</h2>
            <p>Stuur je pakket naar: {{shop.return_address}}.</p>
            <p>Doe een briefje met je bestelnummer in het pakket. Dan weten we snel van wie het is.</p>
            <h2>Wat je terugkrijgt</h2>
            <ul>
            <li>Stuur je alles terug, dan betalen we de hele bestelling terug. Ook de verzendkosten, tot het bedrag van de goedkoopste standaardverzending die we aanboden.</li>
            <li>Stuur je een deel terug, dan betalen we de prijs van die artikelen terug. De verzendkosten krijg je dan niet terug.</li>
            </ul>
            <p>We mogen met terugbetalen wachten tot we de artikelen terug hebben, of tot je laat zien dat je ze hebt teruggestuurd.</p>
            <h2>Zo houd je de artikelen in goede staat</h2>
            <p>Je mag de artikelen bekijken en uitproberen zoals in een winkel. Ga je verder dan dat en zijn ze daardoor minder waard geworden, dan mogen we die waardevermindering van je terugbetaling aftrekken.</p>
            <h2>Verkeerd, kapot of niet compleet?</h2>
            <p>Dan is het geen herroeping en betaal je geen retourkosten. <a href="/contact?onderwerp=retour">Laat het ons weten</a>, dan zorgen we voor een oplossing. Je hebt daar ook na de bedenktijd recht op: dat is de wettelijke garantie.</p>
            HTML]],
    ],
];
