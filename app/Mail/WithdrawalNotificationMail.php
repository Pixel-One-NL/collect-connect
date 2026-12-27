<?php

declare(strict_types=1);

namespace App\Mail;

use App\Domain\Content\WithdrawalPeriod;
use App\Filament\Resources\Withdrawals\WithdrawalResource;
use App\Models\Withdrawal;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/** Tells the shop that a withdrawal came in. */
class WithdrawalNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Withdrawal $withdrawal, public bool $receiptSent = true) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->withdrawal->email, $this->withdrawal->name)],
            subject: "Nieuwe herroeping {$this->withdrawal->reference}",
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.withdrawals.notification', with: [
            'submittedAt' => WithdrawalReceivedMail::localTime($this->withdrawal),
            'period' => WithdrawalPeriod::for($this->withdrawal)->label(),
            'adminUrl' => WithdrawalResource::getUrl('index', panel: 'dashboard'),
        ]);
    }
}
