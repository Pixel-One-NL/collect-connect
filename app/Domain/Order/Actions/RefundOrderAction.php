<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Mail\OrderRefundedMail;
use App\Models\Order;
use Illuminate\Contracts\Cache\Lock;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Stripe\ErrorObject;
use Stripe\Exception\ApiErrorException;
use Stripe\Refund;

class RefundOrderAction
{
    /**
     * Refund (part of) a paid order through its payment provider. Orders of
     * other providers are only recorded as refunded.
     *
     * @throws ValidationException when the amount cannot be refunded
     */
    public function handle(Order $order, int $amountCents, string $reason): Order
    {
        $lock = $this->lock($order);

        if (! $lock->get()) {
            $this->fail('Er wordt al een terugbetaling voor deze bestelling verwerkt.');
        }

        try {
            $seenRefundedCents = (int) $order->refunded_cents;
            $order->refresh();

            if ($order->refunded_cents !== $seenRefundedCents) {
                $this->fail('Er is intussen al een bedrag terugbetaald. Controleer de bestelling en probeer het opnieuw.');
            }
            if ($amountCents <= 0 || $amountCents > $order->refundableCents()) {
                $this->fail('Dit bedrag kan niet worden terugbetaald.');
            }

            $refund = $order->payment_provider === 'stripe' ? $this->refundAtStripe($order, $amountCents, $reason) : null;

            return $this->record($order, $amountCents, $reason, $refund?->id);
        } finally {
            $lock->release();
        }
    }

    /**
     * Give back the full payment of an order that was cancelled before the money
     * arrived. Safe to repeat; a Stripe error bubbles up so the webhook retries.
     *
     * @throws ApiErrorException
     */
    public function refundLatePayment(Order $order): Order
    {
        return $this->lock($order)->block(10, function () use ($order): Order {
            $order->refresh();

            if ($order->refunded_cents >= $order->total_cents) {
                return $order;
            }

            $refund = null;
            $reason = 'Betaald na annulering';

            try {
                $refund = app(StripePaymentGateway::class)->refund($order, $order->total_cents, $reason, "late-refund-{$order->number}");
            } catch (ApiErrorException $exception) {
                if ($exception->getStripeCode() !== ErrorObject::CODE_CHARGE_ALREADY_REFUNDED) {
                    throw $exception;
                }
            }

            if ($refund !== null && $this->isRejected($refund)) {
                report(new RuntimeException("Stripe rejected the automatic refund of cancelled order {$order->number}."));

                return $order;
            }

            return $this->record($order, $order->total_cents, $reason, $refund?->id, 'Betaald nadat de bestelling was geannuleerd. Het volledige bedrag is automatisch terugbetaald.');
        });
    }

    /**
     * Take over the total refunded amount reported by Stripe. Never lowers it,
     * because events can arrive out of order.
     */
    public function syncRefundedTotal(Order $order, int $refundedCents): Order
    {
        return DB::transaction(function () use ($order, $refundedCents): Order {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            return $this->applyRefundedTotal($locked, $refundedCents);
        });
    }

    private function refundAtStripe(Order $order, int $amountCents, string $reason): Refund
    {
        if ($order->payment_intent_id === null) {
            $this->fail('De Stripe-betaling van deze bestelling is onbekend. Betaal terug via het Stripe-dashboard.');
        }

        try {
            $refund = app(StripePaymentGateway::class)->refund(
                $order,
                $amountCents,
                $reason,
                "refund-{$order->number}-{$order->refunded_cents}-{$amountCents}",
            );
        } catch (ApiErrorException $exception) {
            report($exception);
            $this->fail('Stripe kon de terugbetaling niet bevestigen. Controleer de betaling in Stripe voordat je het opnieuw probeert.');
        }

        if ($this->isRejected($refund)) {
            $this->fail('Stripe heeft de terugbetaling geweigerd.');
        }

        return $refund;
    }

    private function isRejected(Refund $refund): bool
    {
        return in_array($refund->status, [Refund::STATUS_FAILED, Refund::STATUS_CANCELED], true);
    }

    /** The webhook may have synced this refund already, so the total is absolute. */
    private function record(Order $order, int $amountCents, string $reason, ?string $refundId, ?string $attention = null): Order
    {
        $refundedCents = $order->refunded_cents + $amountCents;

        DB::transaction(function () use ($order, $amountCents, $reason, $refundId, $attention, $refundedCents): void {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
            $meta = $locked->meta ?? [];
            $meta['refunds'][] = ['id' => $refundId, 'amount_cents' => $amountCents, 'reason' => $reason, 'refunded_at' => now()->toIso8601String()];

            if ($attention !== null) {
                $meta['attention'] = $attention;
            }

            $this->applyRefundedTotal($locked->forceFill(['meta' => $meta]), $refundedCents);
        });

        Mail::to($order->email)->queue(new OrderRefundedMail($order->refresh(), $amountCents));

        return $order;
    }

    private function applyRefundedTotal(Order $order, int $refundedCents): Order
    {
        $total = min($order->total_cents, max($order->refunded_cents, $refundedCents));

        $order->forceFill([
            'refunded_cents' => $total,
            'payment_status' => match (true) {
                $total === 0 => $order->payment_status,
                $total >= $order->total_cents => 'refunded',
                default => 'partially_refunded',
            },
        ])->save();

        return $order;
    }

    private function lock(Order $order): Lock
    {
        return Cache::lock("order:refund:{$order->id}", 120);
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['amount' => $message]);
    }
}
