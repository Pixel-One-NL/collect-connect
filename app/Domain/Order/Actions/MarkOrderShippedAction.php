<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Mail\OrderShippedMail;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Marks a paid order as shipped and informs the customer once, no matter how
 * often the admin or the Bricqer sync calls it.
 */
class MarkOrderShippedAction
{
    /**
     * @throws ValidationException when the order is unpaid or cancelled
     */
    public function handle(Order $order, ?string $trackingCode = null, ?string $trackingUrl = null): Order
    {
        return DB::transaction(function () use ($order, $trackingCode, $trackingUrl): Order {
            /** @var Order $locked */
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            if ($locked->shipped_at !== null) {
                return $locked;
            }
            if ($locked->paid_at === null || $locked->status === 'cancelled') {
                throw ValidationException::withMessages(['order' => 'Alleen een betaalde bestelling kan worden verzonden.']);
            }

            $trackingUrl = trim((string) $trackingUrl);
            $locked->forceFill([
                'shipped_at' => now(),
                'fulfilment_status' => $locked->fulfilment_status === 'completed' ? 'completed' : 'shipped',
                'tracking_code' => trim((string) $trackingCode) ?: $locked->tracking_code,
                'tracking_url' => Str::isUrl($trackingUrl, ['http', 'https']) ? $trackingUrl : $locked->tracking_url,
            ])->save();

            Mail::to($locked->email)->queue(new OrderShippedMail($locked));

            return $locked;
        }, 3);
    }
}
