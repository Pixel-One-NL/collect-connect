<?php

declare(strict_types=1);

namespace App\Domain\Payment\Actions;

use App\Domain\Payment\Contracts\PaymentGateway;
use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Models\Order;
use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Stripe\Checkout\Session;
use Stripe\Exception\ApiConnectionException;
use Stripe\Exception\ApiErrorException;

/**
 * Starts or resumes payment of a pending order and stores the payment page in
 * meta.redirect_url. An open session is reused, so an order never has two
 * payable sessions.
 */
class StartPaymentAction
{
    /** Stripe's minimum of 30 minutes, plus one to survive clock drift. */
    private const int MIN_SESSION_MINUTES = 31;

    public function __construct(private PaymentGateway $payments) {}

    /** Whether the customer can be sent to a payment page right now. */
    public static function isPossible(Order $order): bool
    {
        if (! $order->canPay()) {
            return false;
        }

        return match ($order->payment_provider ?? config('payment.default')) {
            'stripe' => self::hasTimeForSession($order)
                || ($order->payment_reference !== null && (int) data_get($order->meta, 'payment_attempt.expires_at') > now()->timestamp),
            'testing' => Route::has('checkout.payment.simulate'),
            default => false,
        };
    }

    /**
     * @throws ApiErrorException
     */
    public function handle(Order $order): Order
    {
        return Cache::lock("payment:start:{$order->id}", 120)->block(10, fn (): Order => $this->start($order->refresh()));
    }

    private function start(Order $order): Order
    {
        if (! $order->canPay()) {
            return $order;
        }

        if ($order->payment_reference !== null) {
            if ($order->payment_provider !== 'stripe') {
                return $order;
            }

            try {
                $session = app(SettleStripeSessionAction::class)->handle($order, $order->payment_reference);
            } catch (ApiErrorException $exception) {
                if (! StripePaymentGateway::isMissing($exception)) {
                    throw $exception;
                }
                $session = null;
            }

            if ($session !== null && $session->status !== Session::STATUS_EXPIRED) {
                return $order->refresh();
            }
        }

        if ($this->payments->name() === 'stripe') {
            if (! self::hasTimeForSession($order)) {
                $this->update($order, fn (array $meta): array => ['meta' => [...$meta, 'redirect_url' => null]]);

                return $order->refresh();
            }

            $this->prepareAttempt($order);
        }

        try {
            $payment = $this->payments->initiate($order);
        } catch (ApiErrorException $exception) {
            // Stripe replays the stored error for a reused key; only a lost
            // connection leaves open whether the session was created.
            if (! $exception instanceof ApiConnectionException) {
                $this->update($order, fn (array $meta): array => ['meta' => [...$meta, 'payment_attempt' => [...$meta['payment_attempt'], 'expires_at' => 0]]]);
            }

            throw $exception;
        }

        $stored = $this->update($order, fn (array $meta): array => [
            'payment_provider' => $payment->provider,
            'payment_reference' => $payment->reference,
            'payment_status' => 'pending',
            'meta' => [...$meta, 'redirect_url' => $payment->redirectUrl, 'simulated' => $payment->provider === 'testing'],
        ]);

        if (! $stored && $payment->provider === 'stripe') {
            app(StripePaymentGateway::class)->expireSession((string) $payment->reference);
        }

        return $order->refresh();
    }

    /** Reuses an attempt whose response got lost, so Stripe returns the same session. */
    private function prepareAttempt(Order $order): void
    {
        $attempt = data_get($order->meta, 'payment_attempt', ['number' => 0, 'expires_at' => 0]);

        if ($order->payment_reference === null && $attempt['expires_at'] >= now()->addMinutes(self::MIN_SESSION_MINUTES)->timestamp) {
            return;
        }

        $expiresAt = now()->addMinutes(max(self::MIN_SESSION_MINUTES, (int) config('payment.session_minutes')))
            ->min($order->paymentExpiresAt());

        $this->update($order, fn (array $meta): array => ['meta' => [...$meta, 'payment_attempt' => [
            'number' => $attempt['number'] + 1,
            'expires_at' => $expiresAt->timestamp,
        ]]]);
        $order->refresh();
    }

    private static function hasTimeForSession(Order $order): bool
    {
        return $order->paymentExpiresAt()?->gte(now()->addMinutes(self::MIN_SESSION_MINUTES)) === true;
    }

    /**
     * Update the order if it is still waiting for payment.
     *
     * @param  Closure(array<string, mixed>): array<string, mixed>  $attributes  receives the current meta
     */
    private function update(Order $order, Closure $attributes): bool
    {
        return DB::transaction(function () use ($order, $attributes): bool {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            return $locked->status === 'pending_payment'
                && $locked->paid_at === null
                && $locked->forceFill($attributes($locked->meta ?? []))->save();
        });
    }
}
