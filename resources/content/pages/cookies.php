<?php

declare(strict_types=1);

return [
    'title' => 'Cookies',
    'meta_description' => 'We gebruiken alleen cookies die nodig zijn om de webshop te laten werken.',
    'legal' => true,
    'blocks' => [
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p>Cookies zijn kleine bestanden die een website op je apparaat zet. We gebruiken alleen cookies die nodig zijn om de webshop te laten werken. We meten je bezoek niet en plaatsen geen cookies voor reclame. Daarom zie je hier geen cookiemelding.</p>
            <p>Laatst bijgewerkt: {{page.updated_at}}</p>
            HTML]],
        ['type' => 'heading', 'data' => ['text' => 'Onze cookies']],
        ['type' => 'table', 'data' => [
            'headers' => ['Cookie', 'Waarvoor', 'Hoe lang'],
            'rows' => [
                ['cells' => ['{{site.session_cookie}}', 'Onthoudt je winkelwagen en of je bent ingelogd', 'Tot {{site.session_minutes}} minuten na je laatste bezoek']],
                ['cells' => ['XSRF-TOKEN', 'Beveiligt formulieren tegen misbruik', 'Tot {{site.session_minutes}} minuten na je laatste bezoek']],
                ['cells' => ['remember_web_…', 'Houdt je ingelogd. Alleen als je daar bij het inloggen voor kiest', 'Maximaal 400 dagen, of tot je uitlogt']],
            ],
        ]],
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <h2>Opslag in je browser</h2>
            <p>Kies je in de webshop voor een raster of een lijst, dan bewaart je browser die keuze. De website kan ook kort technische gegevens in je browser bewaren om goed door de pagina’s te bladeren. We gebruiken dit niet om je te volgen.</p>
            <h2>Betalen bij Stripe</h2>
            <p>Voor het betalen ga je naar de betaalpagina van Stripe. Stripe plaatst daar zelf cookies, onder andere om fraude te voorkomen. Meer daarover lees je in het <a href="https://stripe.com/nl/legal/cookies-policy">cookiebeleid van Stripe</a>.</p>
            <h2>Cookies verwijderen</h2>
            <p>Je kunt cookies verwijderen of blokkeren in de instellingen van je browser. Zonder onze cookies werken je winkelwagen, inloggen en afrekenen niet.</p>
            <p>Hoe we met persoonsgegevens omgaan, lees je in onze <a href="/pages/privacy">privacyverklaring</a>. Heb je een vraag? Je bereikt ons via {{shop.contact}}.</p>
            HTML]],
    ],
];
