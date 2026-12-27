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
use Stripe\Exception\IdempotencyException;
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
                $this->fail('Het terugbetaalde bedrag is intussen gewijzigd. Controleer de bestelling en probeer het opnieuw.');
            }
            if ($amountCents <= 0 || $amountCents > $order->refundableCents()) {
                $this->fail('Dit bedrag kan niet worden terugbetaald.');
            }

            $refund = $order->payment_provider === 'stripe' ? $this->refundAtStripe($order, $amountCents) : null;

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
                $refund = app(StripePaymentGateway::class)->refund($order, $order->total_cents, "late-refund-{$order->number}-{$this->attempt($order)}");
            } catch (ApiErrorException $exception) {
                if ($exception->getStripeCode() !== ErrorObject::CODE_CHARGE_ALREADY_REFUNDED) {
                    $this->raiseAttemptAfter($exception, $order);

                    throw $exception;
                }
            }

            if ($refund !== null && $this->isRejected($refund)) {
                $this->raiseAttempt($order);
                report(new RuntimeException("Stripe rejected the automatic refund of cancelled order {$order->number}."));

                return $order;
            }

            return $this->record($order, $order->total_cents, $reason, $refund?->id, 'Betaald nadat de bestelling was geannuleerd. Het volledige bedrag is automatisch terugbetaald.');
        });
    }

    /**
     * Take over the refunds as they are at Stripe right now. Events only trigger
     * this and their amounts are ignored: a refund can still fail after it was
     * accepted, and events arrive late or out of order.
     *
     * @throws ApiErrorException
     */
    public function syncWithStripe(Order $order): Order
    {
        return $this->lock($order)->block(10, function () use ($order): Order {
            $refunds = app(StripePaymentGateway::class)->refundsOf($order->refresh());

            return DB::transaction(function () use ($order, $refunds): Order {
                $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
                $refundedCents = 0;

                foreach ($refunds as $refund) {
                    if ($this->isRejected($refund)) {
                        $this->flagRejected($locked, $refund);
                    } else {
                        $refundedCents += $refund->amount;
                    }
                }

                return $this->applyRefundedTotal($locked, $refundedCents);
            });
        });
    }

    private function refundAtStripe(Order $order, int $amountCents): Refund
    {
        if ($order->payment_intent_id === null) {
            $this->fail('De Stripe-betaling van deze bestelling is onbekend. Betaal terug via het Stripe-dashboard.');
        }

        try {
            $refund = app(StripePaymentGateway::class)->refund(
                $order,
                $amountCents,
                "refund-{$order->number}-{$this->attempt($order)}-{$order->refunded_cents}-{$amountCents}",
            );
        } catch (ApiErrorException $exception) {
            report($exception);
            $this->raiseAttemptAfter($exception, $order);
            $this->fail('Stripe kon de terugbetaling niet bevestigen. Controleer de betaling in Stripe voordat je het opnieuw probeert.');
        }

        if ($this->isRejected($refund)) {
            $this->raiseAttempt($order);
            $this->fail('Stripe heeft de terugbetaling geweigerd.');
        }

        return $refund;
    }

    private function isRejected(Refund $refund): bool
    {
        return in_array($refund->status, [Refund::STATUS_FAILED, Refund::STATUS_CANCELED], true);
    }

    private function attempt(Order $order): int
    {
        return (int) data_get($order->meta, 'refund_attempt', 1);
    }

    /**
     * Stripe replays its stored answer for a reused key, so a refused refund
     * needs a new one. After any other error the refund may exist, and only the
     * same key prevents paying it twice.
     */
    private function raiseAttemptAfter(ApiErrorException $exception, Order $order): void
    {
        if (! $exception instanceof IdempotencyException && in_array($exception->getHttpStatus(), [400, 402], true)) {
            $this->raiseAttempt($order);
        }
    }

    private function raiseAttempt(Order $order): void
    {
        DB::transaction(function () use ($order): void {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
            $locked->forceFill(['meta' => [...($locked->meta ?? []), 'refund_attempt' => $this->attempt($locked) + 1]])->save();
        });
    }

    /** Marks a refund as failed once, so a flag the admin has dealt with does not return. */
    private function flagRejected(Order $order, Refund $refund): void
    {
        $meta = $order->meta ?? [];

        if (in_array($refund->id, $meta['failed_refund_ids'] ?? [], true)) {
            return;
        }

        $meta['failed_refund_ids'][] = $refund->id;
        $meta['refund_attempt'] = $this->attempt($order) + 1;
        $meta['attention'] = "Terugbetaling {$refund->id} van € ".number_format($refund->amount / 100, 2, ',', '.').' is mislukt; de klant heeft dit bedrag niet ontvangen. '
            .($order->paid_at === null ? 'Betaal terug via het Stripe-dashboard.' : 'Betaal het bedrag opnieuw terug.');
        $order->forceFill(['meta' => $meta]);
    }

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
        $total = min($order->total_cents, $refundedCents);

        $order->forceFill([
            'refunded_cents' => $total,
            'payment_status' => match (true) {
                $total === 0 && $order->paid_at !== null => 'paid',
                $total === 0 => $order->status === 'cancelled' ? 'cancelled' : $order->payment_status,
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
