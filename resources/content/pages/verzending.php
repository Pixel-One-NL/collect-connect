<?php

declare(strict_types=1);

return [
    'title' => 'Verzending',
    'meta_description' => 'Verzendkosten, levertijd en bezorging in Nederland en België.',
    'legal' => false,
    'blocks' => [
        ['type' => 'html', 'data' => ['html' => '<p>We bezorgen in Nederland en België, met PostNL.</p>']],
        ['type' => 'heading', 'data' => ['text' => 'Verzendkosten']],
        ['type' => 'shipping_rates', 'data' => ['enabled' => true]],
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p>{{shop.free_shipping}}</p>
            <p>De kosten hangen af van je land en het gewicht van je bestelling. Bij het afrekenen zie je welke verzendmethoden je kunt kiezen en wat je in totaal betaalt.</p>
            <h2>Levertijd</h2>
            <p>{{shop.same_day}}</p>
            <p>Je ontvangt je bestelling uiterlijk 30 dagen nadat je die hebt geplaatst. Lukt dat niet, dan laten we het je op tijd weten.</p>
            <h2>Je bestelling volgen</h2>
            <p>Bij <a href="/klantenservice#bestelling-volgen">Bestelling volgen</a> bekijk je de status met je bestelnummer en postcode. Verzenden we met track &amp; trace, dan vind je daar ook de link om je pakket te volgen.</p>
            <h2>Kwijt, beschadigd of niet compleet</h2>
            <p>Is je pakket niet aangekomen, is er iets kapot of mist er een onderdeel? <a href="/contact?onderwerp=bestelling">Laat het ons weten</a>, dan lossen we het op. Tot je je pakket hebt ontvangen, is het risico voor ons.</p>
            <h2>Toch niet wat je zocht?</h2>
            <p>Lees op <a href="/pages/retourneren">Retourneren &amp; herroepen</a> hoe je je bestelling terugstuurt.</p>
            HTML]],
    ],
];
