<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Domain\Order\Actions\RefundOrderAction;
use App\Domain\Payment\Actions\SettleStripeSessionAction;
use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Stripe\Charge;
use Stripe\Checkout\Session;
use Stripe\Event;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Exception\UnexpectedValueException;
use Stripe\Refund;

/**
 * Receives Stripe events. Events we cannot use are acknowledged; any exception
 * results in a 500, which makes Stripe deliver the event again.
 */
class StripeWebhookController extends Controller
{
    private const array REFUND_EVENTS = [
        Event::CHARGE_REFUNDED,
        Event::CHARGE_REFUND_UPDATED,
        Event::REFUND_UPDATED,
        Event::REFUND_FAILED,
    ];

    public function __construct(
        private StripePaymentGateway $gateway,
        private SettleStripeSessionAction $settle,
        private RefundOrderAction $refunds,
    ) {}

    public function __invoke(Request $request): Response
    {
        try {
            $event = $this->gateway->constructEvent($request);
        } catch (SignatureVerificationException|UnexpectedValueException) {
            abort(400);
        }

        $object = $event->data->object ?? null;

        if ($object instanceof Session) {
            $this->handleSession($event, $object);
        } elseif (($object instanceof Charge || $object instanceof Refund) && in_array($event->type, self::REFUND_EVENTS, true)) {
            $this->handleRefund($object);
        }

        return response()->noContent(200);
    }

    private function handleSession(Event $event, Session $session): void
    {
        $order = $this->findOrder($session->metadata['order_number'] ?? null);

        if ($order === null) {
            return;
        }

        match ($event->type) {
            Event::CHECKOUT_SESSION_COMPLETED,
            Event::CHECKOUT_SESSION_ASYNC_PAYMENT_SUCCEEDED => $this->settle->handle($order, $session->id),
            Event::CHECKOUT_SESSION_ASYNC_PAYMENT_FAILED => $this->updateUnpaidStatus($order, $session, 'failed'),
            Event::CHECKOUT_SESSION_EXPIRED => $this->updateUnpaidStatus($order, $session, 'expired'),
            default => null,
        };
    }

    /** Only the current session of an order that is still unpaid may change its status. */
    private function updateUnpaidStatus(Order $order, Session $session, string $status): void
    {
        Order::query()->whereKey($order->id)
            ->where('status', 'pending_payment')
            ->whereNull('paid_at')
            ->where('payment_reference', $session->id)
            ->update(['payment_status' => $status]);
    }

    private function handleRefund(Charge|Refund $object): void
    {
        $intentId = is_string($object->payment_intent) ? $object->payment_intent : $object->payment_intent?->id;
        $order = $intentId === null ? null : Order::query()->where('payment_intent_id', $intentId)->first();

        if ($order !== null) {
            $this->refunds->syncWithStripe($order);
        }
    }

    /** By number, not id: ids repeat across environments that share a Stripe account. */
    private function findOrder(?string $number): ?Order
    {
        return $number === null ? null : Order::query()->where('number', $number)->first();
    }
}
