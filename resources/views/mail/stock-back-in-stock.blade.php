@use('App\Mail\MailText')
<x-mail::message>
# Weer op voorraad

Goed nieuws! **{!! MailText::line($productName) !!}**{!! $product->color ? ' in de kleur '.MailText::line($product->color->name) : '' !!} is weer op voorraad.

Je kunt het nu bestellen voor {{ MailText::euro((int) $product->price) }} per stuk. Op is op: we reserveren het artikel niet.

<x-mail::button :url="route('product.show', $product)">Bekijk product</x-mail::button>

Je krijgt dit bericht eenmalig, omdat je hebt gevraagd om een melding voor dit artikel.

@include('mail.partials.shop')
</x-mail::message>
