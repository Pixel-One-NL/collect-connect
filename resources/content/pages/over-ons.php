<?php

declare(strict_types=1);

return [
    'title' => 'Over ons',
    'meta_description' => 'Bij Collect2Connect koop je losse LEGO® onderdelen en minifiguren per stuk.',
    'legal' => false,
    'blocks' => [
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p>{{shop.name}} is een webshop voor losse LEGO® onderdelen en minifiguren. Je bestelt per stuk, dus je koopt alleen wat je nodig hebt.</p>
            <h2>Wat je bij ons vindt</h2>
            <ul>
            <li><strong>Losse onderdelen.</strong> Zoek op naam, kleur of onderdeelnummer en kies zelf het aantal.</li>
            <li><strong>Minifiguren.</strong> Bekijk ze per thema, met de prijs en voorraad erbij.</li>
            <li><strong>Hulp bij je set.</strong> Zoek je set op en zie welke onderdelen en minifiguren erbij horen. Zo vind je snel het steentje dat je mist.</li>
            </ul>
            <p>We verkopen nieuwe, originele LEGO® producten en bezorgen in Nederland en België.</p>
            <h2>Vragen?</h2>
            <p>Kijk bij de <a href="/klantenservice">klantenservice</a> of stuur ons een bericht via het <a href="/contact">contactformulier</a>.</p>
            HTML]],
    ],
];
