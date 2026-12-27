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

class OrderRefundedMail extends Mailable implements ShouldQueueAfterCommit
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order, public int $amountCents) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Terugbetaling voor bestelling '.$this->order->number);
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.orders.refunded');
    }
}
