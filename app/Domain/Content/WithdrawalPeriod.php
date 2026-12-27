<?php

declare(strict_types=1);

namespace App\Domain\Content;

use App\Models\Withdrawal;
use Illuminate\Support\Carbon;

/**
 * Whether a withdrawal was sent within the withdrawal period, as far as we can tell. The period
 * starts at delivery, which we don't know, so a late statement is a reason to check, not to refuse.
 */
enum WithdrawalPeriod: string
{
    case Within = 'within';
    case Check = 'check';
    case NotShipped = 'not_shipped';
    case NoOrder = 'no_order';

    public static function for(Withdrawal $withdrawal): self
    {
        $order = $withdrawal->order;
        if ($order === null) {
            return self::NoOrder;
        }
        if ($order->shipped_at === null) {
            return self::NotShipped;
        }

        $earliestEnd = $order->shipped_at->copy()->timezone('Europe/Amsterdam')->addDays((int) config('shop.return_days'))->endOfDay();

        return Carbon::parse($withdrawal->submitted_at)->lessThanOrEqualTo($earliestEnd) ? self::Within : self::Check;
    }

    public function label(): string
    {
        return match ($this) {
            self::Within => 'Binnen de bedenktijd',
            self::Check => 'Controleer de bezorgdatum',
            self::NotShipped => 'Geen verzenddatum bekend',
            self::NoOrder => 'Geen bestelling gevonden',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Within => 'success',
            self::Check => 'warning',
            self::NotShipped => 'gray',
            self::NoOrder => 'danger',
        };
    }
}
