<?php

declare(strict_types=1);

return [
    'title' => 'Algemene voorwaarden',
    'meta_description' => 'De algemene voorwaarden voor het bestellen van losse LEGO® onderdelen en minifiguren.',
    'legal' => true,
    'blocks' => [
        ['type' => 'toc', 'data' => ['enabled' => true]],
        ['type' => 'html', 'data' => ['html' => <<<'HTML'
            <p>Deze voorwaarden gelden voor bestellingen bij {{shop.name}}. Je kunt deze pagina opslaan of printen.</p>
            <p>Laatst bijgewerkt: {{page.updated_at}}</p>
            <h2>1. Wie wij zijn</h2>
            <p>{{shop.details}}</p>
            <h2>2. Wanneer deze voorwaarden gelden</h2>
            <p>Deze voorwaarden horen bij elk aanbod van {{shop.name}} en bij elke bestelling die je via deze webshop plaatst. Voor je bestelling geldt de versie die op dat moment op de website staat.</p>
            <p>Bestel je als consument? Dan houd je altijd de rechten die de wet je geeft, ook als er iets anders in deze voorwaarden zou staan. Wat hieronder over de bedenktijd staat, geldt alleen voor consumenten.</p>
            <h2>3. Aanbod en prijzen</h2>
            <p>We verkopen nieuwe, losse LEGO® onderdelen en minifiguren. Op de setpagina’s zie je welke onderdelen en minifiguren bij een set horen. Complete sets verkopen we niet.</p>
            <p>Alle prijzen zijn in euro’s en inclusief btw. De verzendkosten komen daar nog bij. Je ziet het totaalbedrag voordat je de bestelling plaatst.</p>
            <p>We beschrijven onze artikelen zo zorgvuldig mogelijk. Aan een duidelijke vergissing, zoals een prijs waarvan je kon begrijpen dat die niet klopte, zijn we niet gebonden.</p>
            <h2>4. Je bestelling</h2>
            <p>De koopovereenkomst komt tot stand als je op de knop “Bestelling met betalingsverplichting” klikt. Controleer je gegevens daarom goed: tot dat moment kun je alles nog aanpassen.</p>
            <p>Zodra je betaling is gelukt, sturen we je een bevestiging per e-mail. We houden de artikelen kort voor je vast terwijl je betaalt. Is er dan niet betaald, dan vervalt de bestelling en betaal je niets.</p>
            <p>Kunnen we een artikel onverhoopt toch niet leveren, dan laten we je dat zo snel mogelijk weten en betalen we het bedrag voor dat artikel terug.</p>
            <h2>5. Betalen</h2>
            <p>Je kunt betalen met iDEAL (Nederland), Bancontact (België) of creditcard. Je betaalt direct bij het plaatsen van je bestelling. We rekenen geen extra kosten voor een betaalmethode.</p>
            <p>De betaling verloopt via de beveiligde betaalpagina van onze betaaldienstverlener Stripe.</p>
            <h2>6. Levering</h2>
            <p>We bezorgen in Nederland en België, met PostNL. De actuele verzendkosten staan op de pagina <a href="/pages/verzending">Verzending</a> en zie je bij het afrekenen.</p>
            <p>Je ontvangt je bestelling uiterlijk 30 dagen nadat je die hebt geplaatst. Lukt dat niet, dan laten we het je op tijd weten. Je mag ons dan een redelijke extra termijn geven. Leveren we ook dan niet, dan mag je de overeenkomst ontbinden en krijg je je geld zo snel mogelijk terug.</p>
            <p>Raakt je pakket onderweg kwijt of beschadigd, dan is dat ons risico tot het moment dat jij, of iemand die jij hebt aangewezen, het heeft ontvangen.</p>
            <h2>7. Bedenktijd en herroeping</h2>
            <p>Als consument mag je de koop binnen {{shop.return_days}} dagen ontbinden, zonder een reden te geven. De bedenktijd begint op de dag nadat je de bestelling hebt ontvangen. Krijg je je bestelling in meerdere pakketten, dan telt de dag waarop je het laatste pakket hebt ontvangen. Is de laatste dag een zaterdag, zondag of feestdag, dan loopt de bedenktijd door tot en met de eerstvolgende werkdag.</p>
            <h3>Zo laat je het weten</h3>
            <p>Je kunt op elk van deze manieren herroepen:</p>
            <ul>
            <li>online via <a href="/herroepen">Hier de overeenkomst ontbinden</a>. De link staat onderaan elke pagina. Je krijgt direct een bevestiging per e-mail;</li>
            <li>met het <a href="/pages/modelformulier-herroeping">modelformulier voor herroeping</a>;</li>
            <li>met een ander duidelijk bericht aan ons, via {{shop.contact}}.</li>
            </ul>
            <p>Je bent op tijd als je je bericht verstuurt voordat de bedenktijd voorbij is.</p>
            <h3>Terugsturen</h3>
            <p>Stuur de artikelen terug binnen 14 dagen nadat je de herroeping hebt gemeld, naar: {{shop.return_address}}. De kosten van het terugsturen betaal je zelf.</p>
            <p>Je mag de artikelen bekijken en uitproberen zoals je dat in een winkel zou doen. Ga je verder dan nodig is om ze te beoordelen en zijn ze daardoor minder waard geworden, dan mogen we die waardevermindering in rekening brengen.</p>
            <h3>Terugbetaling</h3>
            <p>We betalen je binnen 14 dagen na je melding terug. Herroep je de hele bestelling, dan krijg je ook de verzendkosten terug, tot het bedrag van de goedkoopste standaardverzending die we aanboden. Herroep je een deel van de bestelling, dan betalen we de prijs van die artikelen terug, zonder de verzendkosten.</p>
            <p>We mogen met terugbetalen wachten tot we de artikelen terug hebben, of tot je laat zien dat je ze hebt teruggestuurd. We betalen terug met dezelfde betaalmethode als waarmee jij hebt betaald, tenzij je akkoord gaat met een andere. Dat kost je niets.</p>
            <h2>8. Wettelijke garantie</h2>
            <p>Je hebt recht op een goed product: het moet zijn wat we hebben afgesproken en doen wat je er redelijkerwijs van mag verwachten. Klopt er iets niet, bijvoorbeeld omdat een onderdeel kapot is of ontbreekt, laat het ons dan weten. We herstellen of vervangen het zonder kosten voor jou. Kan dat niet, of niet binnen een redelijke tijd, dan heb je recht op een korting of op je geld terug.</p>
            <p>In Nederland geldt geen vaste garantietermijn. Hoe lang je recht hebt op een oplossing, hangt af van wat je van het product mag verwachten. Woon je in België, dan geldt een wettelijke garantie van twee jaar na de levering. We geven naast deze wettelijke rechten geen eigen garantie.</p>
            <h2>9. Klachten</h2>
            <p>Heb je een klacht? Laat het ons weten via {{shop.contact}}. Omschrijf wat er aan de hand is en noem je bestelnummer. Je krijgt binnen 14 dagen een inhoudelijke reactie, of een bericht wanneer je die kunt verwachten.</p>
            <p>We zijn niet aangesloten bij een geschillencommissie. Komen we er samen niet uit, dan kun je naar de rechter gaan.</p>
            <h2>10. Aansprakelijkheid</h2>
            <p>Voor onze aansprakelijkheid gelden de regels van de wet. We beperken of sluiten je wettelijke rechten als consument niet uit.</p>
            <h2>11. Toepasselijk recht</h2>
            <p>Op onze overeenkomsten is Nederlands recht van toepassing. Woon je als consument in een ander land, zoals België, dan houd je ook de bescherming van de dwingende regels van dat land. Je mag een geschil altijd voorleggen aan de rechter in het land waar je woont.</p>
            <h2>12. LEGO® en andere merken</h2>
            <p>LEGO® is een handelsmerk van de LEGO Group. De LEGO Group sponsort of steunt deze website niet en is niet aan {{shop.name}} verbonden.</p>
            HTML]],
    ],
];
