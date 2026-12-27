<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Domain\Bricqer\Jobs\ExportBricqerOrderJob;
use App\Domain\Payment\PaymentResult;
use App\Mail\OrderPaidMail;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

/**
 * Settles a pending order once a gateway confirms payment. Written to be the
 * single entry point for any driver's callback/webhook, not just the local
 * payment simulator.
 *
 * Stripe money has already been taken by the time this runs. A pending order
 * still holds its stock, so it is accepted even past the reservation TTL; a
 * cancelled order stays cancelled and the customer is refunded.
 */
class MarkOrderPaidAction
{
    public function __construct(private RefundOrderAction $refunds) {}

    public function handle(Order $order, PaymentResult $result): Order
    {
        $isLate = false;

        $settled = DB::transaction(function () use ($order, $result, &$isLate): Order {
            /** @var Order $locked */
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            // Already settled: callbacks may arrive more than once.
            if ($locked->paid_at !== null) {
                return $locked;
            }

            $isLate = $result->isPaid() && $result->provider === 'stripe' && $locked->status !== 'pending_payment';

            if ($isLate) {
                return $this->recordLatePayment($locked, $result);
            }

            if (! $result->isPaid() || $locked->status !== 'pending_payment' || ($result->provider !== 'stripe' && ! $locked->canPay())) {
                throw ValidationException::withMessages(['payment' => 'Deze bestelling kan niet meer worden betaald. Maak een nieuwe bestelling.']);
            }

            $meta = $locked->meta ?? [];
            $meta['payment_confirmed_at'] = now()->toIso8601String();
            $meta['payment_payload'] = $result->payload;
            unset($meta['note']);

            $locked->forceFill([
                'status' => 'paid',
                'payment_status' => 'paid',
                'sync_status' => config('bricqer.orders_enabled') ? 'pending' : 'disabled',
                'paid_at' => now(),
                // Stock is committed now, so it is no longer a reservation that
                // ReleaseUnpaidOrderStockJob may hand back.
                'stock_reserved_at' => null,
                'payment_provider' => $result->provider,
                'payment_reference' => $result->reference ?? $locked->payment_reference,
                'payment_intent_id' => $result->paymentIntentId ?? $locked->payment_intent_id,
                'meta' => $meta,
            ])->save();

            if (config('bricqer.orders_enabled')) {
                ExportBricqerOrderJob::dispatch($locked->id)->afterCommit();
            }
            Mail::to($locked->email)->queue((new OrderPaidMail($locked))->afterCommit());

            return $locked;
        });

        return $isLate ? $this->refunds->refundLatePayment($settled) : $settled;
    }

    /** Stored before the refund, so the payment is visible even if the refund fails. */
    private function recordLatePayment(Order $order, PaymentResult $result): Order
    {
        $order->forceFill([
            'payment_intent_id' => $result->paymentIntentId,
            'meta' => [
                ...($order->meta ?? []),
                'payment_payload' => $result->payload,
                'attention' => $order->refunded_cents >= $order->total_cents
                    ? data_get($order->meta, 'attention')
                    : 'Betaald nadat de bestelling was geannuleerd. De automatische terugbetaling is nog niet bevestigd.',
            ],
        ])->save();

        return $order;
    }
}
