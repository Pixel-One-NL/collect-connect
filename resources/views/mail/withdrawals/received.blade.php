<x-mail::message>
# We hebben je herroeping ontvangen

Je hebt ons laten weten dat je de overeenkomst ontbindt. Bewaar deze e-mail als bewijs.

@include('mail.withdrawals.statement')

## Wat je nu doet

1. Stuur de artikelen terug binnen 14 dagen na je melding. De kosten van het terugsturen betaal je zelf.
2. Doe een briefje met je bestelnummer of het kenmerk in het pakket.
3. Bewaar je verzendbewijs.

Stuur je pakket naar: {{ $returnAddress }}.

Heb je je bestelling nog niet ontvangen? Dan hoef je nu nog niets terug te sturen.

## Je geld terug

We betalen je binnen 14 dagen na je melding terug, met dezelfde betaalmethode als waarmee je hebt betaald. We mogen daarmee wachten tot we de artikelen terug hebben, of tot je laat zien dat je ze hebt verstuurd.

Heb je dit niet zelf verstuurd, of klopt er iets niet? [Neem contact met ons op]({{ route('contact') }}).

Groet,<br>
{{ config('shop.name') }}
</x-mail::message>
