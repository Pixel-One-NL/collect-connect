<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Str;

class OrderShippedMail extends Mailable implements ShouldQueueAfterCommit
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Je bestelling '.$this->order->number.' is onderweg');
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.orders.shipped', with: [
            'items' => $this->order->items()->orderBy('id')->get(),
            'trackingUrl' => Str::isUrl((string) $this->order->tracking_url, ['http', 'https']) ? $this->order->tracking_url : null,
        ]);
    }
}
