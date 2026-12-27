<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\NewsletterSubscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewsletterUnsubscribeMail extends Mailable implements ShouldQueueAfterCommit
{
    use Queueable, SerializesModels;

    public function __construct(public NewsletterSubscriber $subscriber) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Bevestig je afmelding voor de nieuwsbrief');
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.newsletter.unsubscribe', with: [
            'url' => $this->subscriber->unsubscribeUrl(now()->addHours(48)),
        ]);
    }
}
