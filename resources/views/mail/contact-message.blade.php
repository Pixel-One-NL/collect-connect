<x-mail::message>
# {{ $subjectLabel }}

**Van:** {{ $data['name'] }} ({{ $data['email'] }})
@if ($data['order_number'])

**Bestelnummer:** {{ $data['order_number'] }}
@endif

{{ $data['message'] }}

Beantwoord deze mail om direct te reageren.
</x-mail::message>
