<?php

declare(strict_types=1);

// The wording follows the statutory model form (ACM publication 12754); do not make it informal.
return [
    'title' => 'Modelformulier voor herroeping',
    'meta_description' => 'Het wettelijke modelformulier om je bestelling te ontbinden of te herroepen.',
    'legal' => true,
    'blocks' => [
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p><em>Dit formulier alleen invullen en terugzenden als u de overeenkomst wilt ontbinden / herroepen.</em></p>
            <p>Aan:<br>{{shop.legal_name}}<br>{{shop.return_address}}<br>{{shop.email}}</p>
            <p>Ik/Wij (*) deel/delen (*) u hierbij mede dat ik/wij (*) onze overeenkomst betreffende de verkoop van de volgende goederen/levering van de volgende dienst (*) herroep/herroepen (*):</p>
            <p>…………………………………………………………………………</p>
            <p>…………………………………………………………………………</p>
            <p>Besteld op (*)/Ontvangen op (*): ………………………………………</p>
            <p>Naam/Namen consument(en): ………………………………………</p>
            <p>Adres consument(en): ………………………………………</p>
            <p>…………………………………………………………………………</p>
            <p>Handtekening van consument(en) (alleen wanneer dit formulier op papier wordt ingediend): ………………………………………</p>
            <p>Datum: ………………………………………</p>
            <p><em>(*) Doorhalen wat niet van toepassing is.</em></p>
            <hr>
            <p>Je hoeft dit formulier niet te gebruiken. Je kunt je bestelling ook <a href="/herroepen">online herroepen</a>.</p>
            HTML]],
    ],
];
