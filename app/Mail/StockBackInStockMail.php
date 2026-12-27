<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Product;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Sent from the queued DispatchStockNotificationsJob, which marks a request as
 * notified once sending succeeded; that is why this mail is not queued itself.
 */
class StockBackInStockMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Product $product) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Weer op voorraad: '.$this->productName());
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.stock-back-in-stock', with: [
            'productName' => $this->productName(),
        ]);
    }

    private function productName(): string
    {
        return $this->product->productable->name ?? $this->product->commerce_title ?? 'Product';
    }
}
