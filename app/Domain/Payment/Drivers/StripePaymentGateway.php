<?php

declare(strict_types=1);

namespace App\Domain\Payment\Drivers;

use App\Domain\Payment\Contracts\PaymentGateway;
use App\Domain\Payment\PaymentInitiation;
use App\Domain\Payment\PaymentResult;
use App\Domain\Payment\PaymentStatus;
use App\Models\Order;
use Illuminate\Http\Request;
use RuntimeException;
use Stripe\Checkout\Session;
use Stripe\ErrorObject;
use Stripe\Event;
use Stripe\Exception\ApiErrorException;
use Stripe\PaymentIntent;
use Stripe\Refund;
use Stripe\StripeClient;
use Stripe\Webhook;

/**
 * Hosted Stripe Checkout. Every method that talks to Stripe may throw a
 * Stripe\Exception\ApiErrorException and must be called outside a transaction.
 */
class StripePaymentGateway implements PaymentGateway
{
    public function __construct(private StripeClient $stripe) {}

    public function name(): string
    {
        return 'stripe';
    }

    /**
     * Create a Checkout Session for the attempt stored in meta.payment_attempt.
     * Repeating the same attempt returns the same session.
     *
     * Two lines instead of one per item: parts orders can exceed Stripe's limit.
     */
    public function initiate(Order $order): PaymentInitiation
    {
        $attempt = (int) data_get($order->meta, 'payment_attempt.number', 1);
        $expiresAt = (int) data_get($order->meta, 'payment_attempt.expires_at', now()->addMinutes((int) config('payment.session_minutes'))->timestamp);
        $metadata = ['order_id' => (string) $order->id, 'order_number' => $order->number];
        $returnUrl = route('checkout.confirmation', $order);
        $lines = [$this->line("Bestelling {$order->number}", $order->subtotal_cents)];

        if ($order->shipping_cents > 0) {
            $lines[] = $this->line("Verzending: {$order->shipping_method_name}", $order->shipping_cents);
        }

        $session = $this->stripe->checkout->sessions->create([
            'mode' => Session::MODE_PAYMENT,
            'locale' => 'nl',
            'payment_method_types' => [$order->payment_method],
            'adaptive_pricing' => ['enabled' => false],
            'customer_email' => $order->email,
            'client_reference_id' => $order->number,
            'metadata' => $metadata,
            'payment_intent_data' => ['metadata' => $metadata, 'description' => "Bestelling {$order->number}"],
            'line_items' => $lines,
            'expires_at' => $expiresAt,
            'success_url' => $returnUrl.'?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => $returnUrl,
        ], ['idempotency_key' => "checkout-{$order->number}-{$attempt}"]);

        return new PaymentInitiation(provider: $this->name(), reference: $session->id, redirectUrl: $session->url);
    }

    public function handleCallback(Request $request): PaymentResult
    {
        $object = $this->constructEvent($request)->data->object ?? null;

        return $object instanceof Session
            ? $this->resultFor($object)
            : new PaymentResult(provider: $this->name(), status: PaymentStatus::Pending);
    }

    /**
     * @throws \Stripe\Exception\SignatureVerificationException
     * @throws \Stripe\Exception\UnexpectedValueException
     */
    public function constructEvent(Request $request): Event
    {
        $secret = config('services.stripe.webhook_secret');

        if (! is_string($secret) || $secret === '') {
            throw new RuntimeException('Stripe webhooks are not configured. Set STRIPE_WEBHOOK_SECRET.');
        }

        return Webhook::constructEvent($request->getContent(), (string) $request->header('Stripe-Signature'), $secret);
    }

    public function resultFor(Session $session): PaymentResult
    {
        $intent = $session->payment_intent;
        $intentId = $intent instanceof PaymentIntent ? $intent->id : $intent;

        return new PaymentResult(
            provider: $this->name(),
            status: $session->payment_status === Session::PAYMENT_STATUS_PAID ? PaymentStatus::Paid : PaymentStatus::Pending,
            reference: $session->id,
            payload: ['session' => $session->id, 'payment_intent' => $intentId, 'amount_total' => $session->amount_total],
            paymentIntentId: $intentId,
        );
    }

    /** The payment intent is expanded, so isProcessing() can judge the result. */
    public function retrieveSession(string $sessionId): Session
    {
        return $this->stripe->checkout->sessions->retrieve($sessionId, ['expand' => ['payment_intent']]);
    }

    /** Fails when the session was paid in the meantime. */
    public function expireSession(string $sessionId): void
    {
        $this->stripe->checkout->sessions->expire($sessionId);
    }

    /** A completed session whose money is still under way at the bank. */
    public function isProcessing(Session $session): bool
    {
        return $session->payment_intent instanceof PaymentIntent
            && $session->payment_intent->status === PaymentIntent::STATUS_PROCESSING;
    }

    /** Only sends what the idempotency key covers; a retry with other parameters would be refused. */
    public function refund(Order $order, int $amountCents, string $idempotencyKey): Refund
    {
        return $this->stripe->refunds->create([
            'payment_intent' => (string) $order->payment_intent_id,
            'amount' => $amountCents,
            'reason' => Refund::REASON_REQUESTED_BY_CUSTOMER,
            'metadata' => ['order_number' => $order->number],
        ], ['idempotency_key' => $idempotencyKey]);
    }

    /**
     * Every refund of the order's payment, including failed ones.
     *
     * @return list<Refund>
     */
    public function refundsOf(Order $order): array
    {
        $refunds = $this->stripe->refunds->all(['payment_intent' => (string) $order->payment_intent_id, 'limit' => 100]);

        return iterator_to_array($refunds->autoPagingIterator(), false);
    }

    /** The object does not exist for the current key, e.g. after switching from test to live keys. */
    public static function isMissing(ApiErrorException $exception): bool
    {
        return $exception->getStripeCode() === ErrorObject::CODE_RESOURCE_MISSING;
    }

    /**
     * @return array{quantity: int, price_data: array{currency: string, unit_amount: int, product_data: array{name: string}}}
     */
    private function line(string $name, int $amountCents): array
    {
        return ['quantity' => 1, 'price_data' => [
            'currency' => (string) config('payment.currency'),
            'unit_amount' => $amountCents,
            'product_data' => ['name' => $name],
        ]];
    }
}
