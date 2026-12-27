@use('App\Mail\MailText')
<x-mail::message>
# {{ $subjectLabel }}

**Van:** {!! MailText::line($data['name']) !!} ({!! MailText::line($data['email']) !!})
@if ($data['order_number'])

**Bestelnummer:** {!! MailText::line($data['order_number']) !!}
@endif

{!! collect(preg_split('/\R\s*\R/u', $data['message']))->map(MailText::lines(...))->implode("\n\n") !!}

Beantwoord deze mail om direct te reageren.
</x-mail::message>
