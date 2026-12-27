<?php

declare(strict_types=1);

namespace App\Mail;

use App\Domain\Content\PageDocument;
use App\Domain\Payment\PaymentMethods;
use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Locale;

/**
 * The order confirmation the law requires on a durable medium: the full order,
 * the withdrawal information, and the terms and withdrawal form as attachments.
 */
class OrderPaidMail extends Mailable implements ShouldQueueAfterCommit
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Bevestiging van je bestelling '.$this->order->number);
    }

    public function content(): Content
    {
        $shipping = [
            'name' => $this->order->name,
            'company' => $this->order->shipping_company,
            'line1' => $this->order->shipping_line1,
            'line2' => $this->order->shipping_line2,
            'postal_code' => $this->order->shipping_postal_code,
            'city' => $this->order->shipping_city,
            'country_code' => $this->order->shipping_country_code,
        ];

        return new Content(markdown: 'mail.orders.paid', with: [
            'items' => $this->order->items()->orderBy('id')->get(),
            // Prices include 21% VAT.
            'vatCents' => (int) round($this->order->total_cents * 21 / 121),
            'shippingAddress' => $this->addressLines($shipping),
            'billingAddress' => $this->addressLines($this->order->billing_address ?: $shipping),
            'paymentMethod' => PaymentMethods::label($this->order->payment_method) ?? ucfirst((string) $this->order->payment_method),
            'returnDays' => (int) config('shop.return_days'),
        ]);
    }

    /** @return list<Attachment> */
    public function attachments(): array
    {
        // Sellers must also provide the EU guarantee notice after the purchase.
        $attachments = [Attachment::fromPath(public_path('documents/eu-wettelijke-garantie-nl.pdf'))->as('wettelijke-garantie.pdf')->withMime('application/pdf')];
        foreach (['algemene-voorwaarden', 'modelformulier-herroeping'] as $slug) {
            $html = PageDocument::html($slug);
            if ($html !== null) {
                $attachments[] = Attachment::fromData(fn (): string => $html, $slug.'.html')->withMime('text/html');
            }
        }

        return $attachments;
    }

    /**
     * @param  array<string, mixed>  $address
     */
    private function addressLines(array $address): string
    {
        return collect([
            $address['name'] ?? null,
            $address['company'] ?? null,
            filled($address['vat_number'] ?? null) ? 'Btw-nummer: '.$address['vat_number'] : null,
            ($address['line1'] ?? '').' '.($address['house_number'] ?? '').($address['house_addition'] ?? ''),
            $address['line2'] ?? null,
            ($address['postal_code'] ?? '').' '.($address['city'] ?? ''),
            filled($address['country_code'] ?? null) ? Locale::getDisplayRegion('-'.$address['country_code'], 'nl') : null,
        ])->map(MailText::line(...))->filter()->implode("  \n");
    }
}
