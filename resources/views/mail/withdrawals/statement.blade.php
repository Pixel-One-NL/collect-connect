@use('App\Mail\MailText')
**Kenmerk:** {{ $withdrawal->reference }}  
**Ontvangen op:** {{ $submittedAt }} (Nederlandse tijd)  
**Naam:** {!! MailText::line($withdrawal->name) !!}  
**E-mailadres:** {!! MailText::line($withdrawal->email) !!}  
**Bestelnummer:** {!! MailText::line($withdrawal->order_number) !!}

**Herroepen:** {!! $withdrawal->items === null ? 'de hele bestelling' : "\n\n".MailText::lines($withdrawal->items) !!}
