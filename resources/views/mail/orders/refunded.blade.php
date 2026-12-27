@use('App\Mail\MailText')
<x-mail::message>
# Je terugbetaling is onderweg

We hebben **{{ MailText::euro($amountCents) }}** terugbetaald voor bestelling **{{ $order->number }}**.

Je krijgt het bedrag terug via de betaalmethode waarmee je hebt betaald. Meestal staat het binnen 5 tot 10 werkdagen op je rekening.

@if($order->user_id)
<x-mail::button :url="route('account.orders.show', $order)">Bekijk bestelling</x-mail::button>

@endif
@include('mail.partials.shop')
</x-mail::message>
