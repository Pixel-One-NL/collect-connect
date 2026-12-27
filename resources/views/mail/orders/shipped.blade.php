@use('App\Mail\MailText')
<x-mail::message>
# Je bestelling is onderweg

We hebben bestelling **{{ $order->number }}** verzonden met {!! MailText::line($order->shipping_method_name) !!}.

@if(filled($order->tracking_code))
**Track & trace-code:** {!! MailText::line($order->tracking_code) !!}

@endif
@if($trackingUrl)
<x-mail::button :url="$trackingUrl">Volg je pakket</x-mail::button>

@endif
## In dit pakket

@foreach($items as $item)
- {{ $item->quantity }} x {!! MailText::line($item->title) !!}{!! $item->color_name ? ', '.MailText::line($item->color_name) : '' !!}
@endforeach

@if($order->user_id)
[Bekijk je bestelling in je account]({{ route('account.orders.show', $order) }}).

@endif
Toch niet tevreden? Je kunt de overeenkomst binnen {{ (int) config('shop.return_days') }} dagen na ontvangst [herroepen]({{ route('withdrawal.create') }}).

@include('mail.partials.shop')
</x-mail::message>
