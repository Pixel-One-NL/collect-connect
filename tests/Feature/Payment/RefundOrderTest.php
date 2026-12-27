<?php

declare(strict_types=1);

namespace Tests\Feature\Payment;

use App\Domain\Order\Actions\RefundOrderAction;
use App\Mail\OrderRefundedMail;
use App\Models\Order;
use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class RefundOrderTest extends StripeTestCase
{
    public function test_partial_refunds_add_up_to_a_full_refund(): void
    {
        $order = $this->paidStripeOrder();

        $this->refund($order, 1000);
        $this->assertSame(1000, $order->refresh()->refunded_cents);
        $this->assertSame('partially_refunded', $order->payment_status);

        $this->refund($order, 1395);
        $this->assertSame(2395, $order->refresh()->refunded_cents);
        $this->assertSame('refunded', $order->payment_status);
        $this->assertSame(['re_1', 're_2'], array_column($order->meta['refunds'], 'id'));

        [$first, $second] = $this->stripe->requestsTo('post /v1/refunds');
        $this->assertSame('pi_1', $first['params']['payment_intent']);
        $this->assertEquals(1000, $first['params']['amount']);
        $this->assertSame('Beschadigd', $order->meta['refunds'][0]['reason']);
        $this->assertNotSame($first['idempotencyKey'], $second['idempotencyKey']);
        Mail::assertQueued(OrderRefundedMail::class, 2);
        Mail::assertQueued(fn (OrderRefundedMail $mail): bool => $mail->amountCents === 1395);
    }

    public function test_invalid_amounts_are_refused(): void
    {
        $order = $this->paidStripeOrder();

        foreach ([0, -1, 2396] as $amount) {
            $this->assertRefused(fn () => $this->refund($order, $amount));
        }
        $this->assertRefused(fn () => $this->refund($this->stripeOrder(['number' => 'C2C-UNPAID']), 100));

        $this->assertSame([], $this->stripe->requests);
        Mail::assertNothingQueued();
    }

    public function test_a_second_click_does_not_refund_twice(): void
    {
        $order = $this->paidStripeOrder();
        $stale = Order::query()->findOrFail($order->id);

        $lock = Cache::lock("order:refund:{$order->id}", 10);
        $lock->get();
        $this->assertRefused(fn () => $this->refund($order, 500));
        $lock->release();

        $this->refund($order, 500);
        $this->assertRefused(fn () => $this->refund($stale, 500));

        $this->assertSame(500, $order->refresh()->refunded_cents);
        $this->assertCount(1, $this->stripe->requestsTo('post /v1/refunds'));
    }

    public function test_the_webhook_of_a_refund_is_not_counted_twice(): void
    {
        $order = $this->paidStripeOrder();
        $this->refund($order, 500);

        $this->webhook('charge.refunded', ['id' => 'ch_1', 'object' => 'charge', 'payment_intent' => 'pi_1', 'amount_refunded' => 500])->assertOk();

        $this->assertSame(500, $order->refresh()->refunded_cents);
    }

    public function test_a_refund_refused_by_stripe_can_be_retried_with_a_new_key(): void
    {
        Exceptions::fake();
        $order = $this->paidStripeOrder();
        $this->stripe->refuseRefunds = true;
        $this->assertRefused(fn () => $this->refund($order, 500));

        $this->stripe->refuseRefunds = false;
        $this->refund($order, 500);

        $this->assertSame(500, $order->refresh()->refunded_cents);
        $this->assertCount(2, array_unique(array_column($this->stripe->requestsTo('post /v1/refunds'), 'idempotencyKey')));
    }

    public function test_an_unclear_server_error_keeps_the_same_key(): void
    {
        Exceptions::fake();
        $order = $this->paidStripeOrder();
        $this->stripe->failOn = 'refunds';
        $this->assertRefused(fn () => $this->refund($order, 500));

        $this->stripe->failOn = null;
        $this->refund($order, 500);

        $this->assertCount(1, array_unique(array_column($this->stripe->requestsTo('post /v1/refunds'), 'idempotencyKey')));
    }

    public function test_a_stripe_error_records_nothing_and_a_retry_uses_the_same_key(): void
    {
        Exceptions::fake();
        $order = $this->paidStripeOrder();
        $this->stripe->isDown = true;
        $this->assertRefused(fn () => $this->refund($order, 500));
        $this->assertSame(0, $order->refresh()->refunded_cents);

        $this->stripe->isDown = false;
        $this->refund($order, 500);

        $this->assertCount(1, array_unique(array_column($this->stripe->requestsTo('post /v1/refunds'), 'idempotencyKey')));
        $this->assertSame(500, $order->refresh()->refunded_cents);
    }

    public function test_other_providers_only_record_the_refund(): void
    {
        $order = Order::factory()->paid()->create();

        $this->refund($order, $order->total_cents);

        $this->assertSame('refunded', $order->refresh()->payment_status);
        $this->assertSame([], $this->stripe->requests);
        Mail::assertQueued(OrderRefundedMail::class, 1);
    }

    private function refund(Order $order, int $amountCents): Order
    {
        return app(RefundOrderAction::class)->handle($order, $amountCents, 'Beschadigd');
    }

    private function assertRefused(Closure $refund): void
    {
        try {
            $refund();
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('amount', $exception->errors());

            return;
        }

        $this->fail('The refund should have been refused.');
    }
}
