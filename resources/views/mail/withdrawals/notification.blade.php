<x-mail::message>
# Nieuwe herroeping

@include('mail.withdrawals.statement')

**Controle:** {{ $period }}

@if ($receiptSent)
De klant heeft automatisch een ontvangstbevestiging gekregen.
@else
**Let op:** er is geen ontvangstbevestiging verstuurd, omdat er het afgelopen uur al drie naar dit e-mailadres gingen. Is de herroeping echt, stuur de klant dan zelf een bevestiging met de datum en het tijdstip hierboven.
@endif

Betaal binnen 14 dagen na de melding terug. Je mag wachten tot je de artikelen of een verzendbewijs hebt.

<x-mail::button :url="$adminUrl">Bekijk herroepingen</x-mail::button>
</x-mail::message>
