<x-mail::message>
# {{ $subjectLabel }}

**Van:** {{ $data['name'] }} ({{ $data['email'] }})
@if ($data['order_number'])

**Bestelnummer:** {{ $data['order_number'] }}
@endif

{{-- An HTML block without blank lines: Markdown leaves the customer's text (and its line breaks) as typed. --}}
<div style="white-space: normal;">{!! nl2br(e(str_replace("\r\n", "\n", $data['message'])), false) !!}</div>

Beantwoord deze mail om direct te reageren.
</x-mail::message>
