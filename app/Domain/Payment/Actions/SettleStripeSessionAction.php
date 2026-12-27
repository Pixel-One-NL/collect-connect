<?php

declare(strict_types=1);

namespace App\Domain\Payment\Actions;

use App\Domain\Order\Actions\MarkOrderPaidAction;
use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Stripe\Checkout\Session;

/**
 * Asks Stripe for the current state of a Checkout Session and settles the order
 * when it is paid. Shared by the webhook, the confirmation page and the job that
 * releases unpaid stock, so all three apply the same checks.
 */
class SettleStripeSessionAction
{
    public function __construct(private StripePaymentGateway $gateway, private MarkOrderPaidAction $markPaid) {}

    /**
     * @throws \Stripe\Exception\ApiErrorException
     */
    public function handle(Order $order, string $sessionId): Session
    {
        $session = $this->gateway->retrieveSession($sessionId);

        if ($session->payment_status !== Session::PAYMENT_STATUS_PAID) {
            return $session;
        }

        $order->refresh();

        if (
            $session->id !== $order->payment_reference
            || $session->amount_total !== $order->total_cents
            || $session->currency !== config('payment.currency')
        ) {
            $this->flagMismatch($order, $session);

            return $session;
        }

        $this->markPaid->handle($order, $this->gateway->resultFor($session));

        return $session;
    }

    private function flagMismatch(Order $order, Session $session): void
    {
        report(new RuntimeException("Stripe session {$session->id} was paid but does not match order {$order->number}."));

        DB::transaction(function () use ($order, $session): void {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
            $locked->forceFill(['meta' => [
                ...($locked->meta ?? []),
                'attention' => "Stripe-betaling {$session->id} komt niet overeen met deze bestelling. Controleer de betaling in Stripe.",
            ]])->save();
        });
    }
}
