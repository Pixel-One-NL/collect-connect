<?php

declare(strict_types=1);

namespace App\Mail;

use App\Domain\Content\Placeholders;
use App\Models\Withdrawal;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

/**
 * Statutory receipt of a withdrawal: what was sent and when. It says nothing about whether the
 * order was found, because the address is typed in by the sender.
 */
class WithdrawalReceivedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Withdrawal $withdrawal) {}

    public function envelope(): Envelope
    {
        $email = config('shop.contact.email');

        return new Envelope(
            replyTo: is_string($email) && $email !== '' ? [new Address($email)] : [],
            subject: 'Ontvangstbevestiging van je herroeping',
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.withdrawals.received', with: [
            'submittedAt' => self::localTime($this->withdrawal),
            'returnAddress' => Placeholders::text('{{shop.return_address}}'),
        ]);
    }

    public static function localTime(Withdrawal $withdrawal): string
    {
        return Carbon::parse($withdrawal->submitted_at)->timezone('Europe/Amsterdam')->settings(['locale' => 'nl'])->isoFormat('D MMMM YYYY [om] HH:mm:ss [uur]');
    }
}
