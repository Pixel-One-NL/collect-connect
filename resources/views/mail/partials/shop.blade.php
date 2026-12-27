@use('App\Mail\MailText')
@php
    $shopLines = collect([
        config('shop.company.legal_name') ?: config('shop.name'),
        config('shop.contact.address'),
        config('shop.contact.email') ? 'E-mail: '.config('shop.contact.email') : null,
        config('shop.contact.phone') ? 'Telefoon: '.config('shop.contact.phone') : null,
        config('shop.company.coc_number') ? 'KvK-nummer: '.config('shop.company.coc_number') : null,
        config('shop.company.vat_number') ? 'Btw-nummer: '.config('shop.company.vat_number') : null,
    ])->filter()->map(MailText::line(...))->implode("  \n");
@endphp
Vragen? Neem [contact]({{ route('contact') }}) met ons op.

Met vriendelijke groet,

{!! $shopLines !!}
