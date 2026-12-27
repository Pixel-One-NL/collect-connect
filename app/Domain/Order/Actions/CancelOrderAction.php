<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Domain\Product\Services\StockService;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Stripe\Exception\ApiErrorException;

/**
 * Cancels an order that will not be delivered and puts its stock back on sale.
 * A paid order must be refunded in full first, so money never gets forgotten.
 */
class CancelOrderAction
{
    public function __construct(private StockService $stock, private ReleaseUnpaidOrderAction $releaseUnpaid) {}

    public static function allows(Order $order): bool
    {
        if ($order->status === 'cancelled' || $order->shipped_at !== null || in_array($order->fulfilment_status, ['shipped', 'completed', 'delivered'], true)) {
            return false;
        }
        if ($order->paid_at === null) {
            return $order->status === 'pending_payment' && $order->stock_reserved_at !== null;
        }

        // An order that lives in Bricqer has to be cancelled there first.
        return $order->refundableCents() === 0
            && ($order->bricqer_order_id === null ? ! in_array($order->sync_status, ['submitting', 'ambiguous'], true) : $order->bricqer_status === 'CANCELLED');
    }

    /**
     * @throws ValidationException when the order can no longer be cancelled
     */
    public function handle(Order $order): Order
    {
        $order->refresh();

        return $order->paid_at === null && self::allows($order) ? $this->cancelUnpaid($order) : $this->cancelPaid($order);
    }

    private function cancelUnpaid(Order $order): Order
    {
        try {
            // Closes an open Stripe session first, so nobody can pay afterwards.
            $released = $this->releaseUnpaid->handle($order, 'cancelled_by_admin');
        } catch (ApiErrorException $exception) {
            report($exception);
            throw ValidationException::withMessages(['order' => 'Stripe kon de betaling niet sluiten. De bestelling is niet geannuleerd; probeer het later opnieuw.']);
        }
        if (! $released) {
            throw ValidationException::withMessages(['order' => 'Deze bestelling is intussen betaald of de betaling wordt nog verwerkt. Ververs de pagina.']);
        }

        return $order->refresh();
    }

    private function cancelPaid(Order $order): Order
    {
        return DB::transaction(function () use ($order): Order {
            /** @var Order $locked */
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
            if ($locked->paid_at === null || ! self::allows($locked)) {
                throw ValidationException::withMessages(['order' => 'Deze bestelling kan niet worden geannuleerd. Een betaalde bestelling moet eerst volledig zijn terugbetaald.']);
            }

            if ($locked->stock_held) {
                $this->stock->release($locked);
            }

            $locked->forceFill([
                'status' => 'cancelled',
                'fulfilment_status' => 'cancelled',
                'sync_status' => $locked->bricqer_order_id === null ? 'disabled' : $locked->sync_status,
                'meta' => [...($locked->meta ?? []), 'stock_released_at' => now()->toIso8601String(), 'stock_release_reason' => 'cancelled_by_admin'],
            ])->save();

            return $locked;
        }, 3);
    }
}
