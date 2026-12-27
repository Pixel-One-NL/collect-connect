<x-mail::message>
# Nieuwe herroeping

@include('mail.withdrawals.statement')

**Controle:** {{ $period }}

De klant heeft automatisch een ontvangstbevestiging gekregen. Betaal binnen 14 dagen na de melding terug. Je mag wachten tot je de artikelen of een verzendbewijs hebt.

<x-mail::button :url="$adminUrl">Bekijk herroepingen</x-mail::button>
</x-mail::message>
