<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Domain\Payment\Actions\SettleStripeSessionAction;
use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Domain\Product\Services\StockService;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Stripe\Checkout\Session;
use Stripe\Exception\ApiErrorException;

/**
 * Cancels an unpaid order and hands its stock back, after making sure that
 * nobody can still pay for it.
 */
class ReleaseUnpaidOrderAction
{
    public function __construct(private StockService $stock) {}

    /**
     * Returns false without releasing anything when the order turns out to be
     * paid, or is no longer an unpaid reservation.
     *
     * @throws ApiErrorException when Stripe cannot confirm the state; try again later
     */
    public function handle(Order $order, string $reason): bool
    {
        if ($order->status === 'pending_payment' && ! $this->closePayment($order)) {
            return false;
        }

        return DB::transaction(function () use ($order, $reason): bool {
            $locked = Order::query()->lockForUpdate()->find($order->id);

            if (
                $locked === null
                || $locked->status !== 'pending_payment'
                || $locked->stock_reserved_at === null
                || $locked->payment_reference !== $order->payment_reference
            ) {
                return false;
            }

            $this->stock->release($locked);

            $locked->forceFill([
                'status' => 'cancelled',
                'payment_status' => 'cancelled',
                'stock_reserved_at' => null,
                'meta' => [
                    ...($locked->meta ?? []),
                    'stock_released_at' => now()->toIso8601String(),
                    'stock_release_reason' => $reason,
                ],
            ])->save();

            return true;
        }, 3);
    }

    /** Whether the order is certain to stay unpaid. A session unknown to Stripe cannot be paid. */
    private function closePayment(Order $order): bool
    {
        if ($order->payment_provider !== 'stripe' || $order->payment_reference === null) {
            return true;
        }

        $gateway = app(StripePaymentGateway::class);

        try {
            $session = app(SettleStripeSessionAction::class)->handle($order, $order->payment_reference);
        } catch (ApiErrorException $exception) {
            if (! StripePaymentGateway::isMissing($exception)) {
                throw $exception;
            }
            report($exception);

            return true;
        }

        if ($session->payment_status === Session::PAYMENT_STATUS_PAID || $gateway->isProcessing($session)) {
            return false;
        }

        if ($session->status === Session::STATUS_OPEN) {
            $gateway->expireSession($session->id);
        }

        return true;
    }
}
