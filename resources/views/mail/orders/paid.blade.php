@use('App\Mail\MailText')
<x-mail::message>
# Bedankt voor je bestelling

We hebben je betaling ontvangen en gaan met bestelling **{{ $order->number }}** aan de slag. Zodra je pakket onderweg is, krijg je bericht.

Besteld op {{ $order->created_at?->timezone('Europe/Amsterdam')->format('d-m-Y H:i') }}.

<x-mail::table>
| Artikel | Aantal | Prijs per stuk | Totaal |
| :------ | :----: | -------------: | -----: |
@foreach($items as $item)
| {!! MailText::line($item->title) !!}{!! $item->color_name ? ', '.MailText::line($item->color_name) : '' !!}{!! $item->lego_number ? ' (LEGO nr. '.MailText::line($item->lego_number).')' : '' !!} | {{ $item->quantity }} | {{ MailText::euro($item->unit_price_cents) }} | {{ MailText::euro($item->unit_price_cents * $item->quantity) }} |
@endforeach
| Subtotaal | | | {{ MailText::euro($order->subtotal_cents) }} |
| Verzendkosten | | | {{ MailText::euro($order->shipping_cents) }} |
| **Totaal incl. btw** | | | **{{ MailText::euro($order->total_cents) }}** |
| Waarvan 21% btw | | | {{ MailText::euro($vatCents) }} |
</x-mail::table>

**Betaalmethode:** {!! MailText::line($paymentMethod) !!}

**Verzendmethode:** {!! MailText::line($order->shipping_method_name) !!}

## Bezorgadres

{!! $shippingAddress !!}

## Factuuradres

{!! $billingAddress !!}

@if(filled($order->customer_note))
## Je opmerking

{!! MailText::lines($order->customer_note) !!}

@endif
@if($order->user_id)
<x-mail::button :url="route('account.orders.show', $order)">Bekijk bestelling</x-mail::button>

@endif
## Bedenktijd en retourneren

Je mag de overeenkomst binnen {{ $returnDays }} dagen na de dag waarop je de bestelling hebt ontvangen zonder opgave van reden herroepen. Doe dat via [het herroepingsformulier op onze website]({{ route('withdrawal.create') }}), met het modelformulier of met een andere duidelijke verklaring. Stuur de artikelen daarna binnen {{ $returnDays }} dagen terug. De kosten van het terugsturen betaal je zelf.

Bewaar deze e-mail bij je administratie.

@include('mail.partials.shop')
</x-mail::message>
