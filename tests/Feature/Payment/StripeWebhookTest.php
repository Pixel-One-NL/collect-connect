<?php

declare(strict_types=1);

namespace Tests\Feature\Payment;

use App\Domain\Order\Actions\RefundOrderAction;
use App\Mail\OrderPaidMail;
use App\Mail\OrderRefundedMail;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Mail;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;

class StripeWebhookTest extends StripeTestCase
{
    #[DataProvider('paidEvents')]
    public function test_a_paid_session_settles_the_order(string $event): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');

        $this->sessionWebhook($event, 'cs_test_order')->assertOk();

        $order->refresh();
        $this->assertSame('paid', $order->status);
        $this->assertSame('paid', $order->payment_status);
        $this->assertSame('pi_cs_test_order', $order->payment_intent_id);
        $this->assertNull($order->stock_reserved_at);
        $this->assertTrue($order->stock_held);
        Mail::assertQueued(OrderPaidMail::class, 1);
    }

    /**
     * @return list<array{string}>
     */
    public static function paidEvents(): array
    {
        return [['completed'], ['async_payment_succeeded']];
    }

    public function test_duplicate_and_out_of_order_events_change_nothing(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();
        $paidAt = $order->refresh()->paid_at;

        $this->travel(5)->minutes();
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();
        $this->sessionWebhook('async_payment_failed', 'cs_test_order')->assertOk();
        $this->sessionWebhook('expired', 'cs_test_order')->assertOk();

        $order->refresh();
        $this->assertSame('paid', $order->payment_status);
        $this->assertTrue($paidAt->equalTo($order->paid_at));
        Mail::assertQueued(OrderPaidMail::class, 1);
        $this->assertCount(0, $this->stripe->requestsTo('post /v1/refunds'));
    }

    public function test_an_invalid_signature_is_rejected(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');

        $this->webhook('checkout.session.completed', $this->stripe->sessions['cs_test_order'], 'whsec_wrong')->assertBadRequest();
        $this->postJson(route('api.stripe.webhook'), ['type' => 'checkout.session.completed'])->assertBadRequest();

        $this->assertNull($order->refresh()->paid_at);
    }

    public function test_events_are_never_processed_without_a_webhook_secret(): void
    {
        config(['services.stripe.webhook_secret' => null]);
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');

        $this->webhook('checkout.session.completed', $this->stripe->sessions['cs_test_order'], '')->assertInternalServerError();

        $this->assertNull($order->refresh()->paid_at);
    }

    /**
     * @param  array<string, mixed>  $session
     */
    #[DataProvider('mismatches')]
    public function test_a_payment_that_does_not_match_the_order_is_flagged_and_not_accepted(array $session): void
    {
        Exceptions::fake();
        $order = $this->stripeOrder();
        $id = $this->stripe->addSession($order, $session);
        $this->stripe->pay($id);

        $this->sessionWebhook('completed', $id)->assertOk();

        $order->refresh();
        $this->assertSame('pending_payment', $order->status);
        $this->assertNull($order->paid_at);
        $this->assertStringContainsString($id, $order->meta['attention']);
        Exceptions::assertReported(RuntimeException::class);
        Mail::assertNothingQueued();
    }

    /**
     * @return array<string, array{array<string, mixed>}>
     */
    public static function mismatches(): array
    {
        return [
            'amount' => [['amount_total' => 1]],
            'currency' => [['currency' => 'usd']],
            'session' => [['id' => 'cs_test_other']],
        ];
    }

    public function test_a_completed_session_without_money_does_not_settle_the_order(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->sessions['cs_test_order']['status'] = 'complete';

        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();

        $this->assertNull($order->refresh()->paid_at);
    }

    public function test_failed_and_expired_sessions_update_only_the_current_attempt(): void
    {
        $order = $this->stripeOrder();
        $this->sessionWebhook('async_payment_failed', 'cs_test_order')->assertOk();
        $this->assertSame('failed', $order->refresh()->payment_status);

        $this->sessionWebhook('expired', 'cs_test_order')->assertOk();
        $this->assertSame('expired', $order->refresh()->payment_status);
        $this->assertSame('pending_payment', $order->status);

        $order->forceFill(['payment_reference' => 'cs_test_new', 'payment_status' => 'pending'])->save();
        $this->sessionWebhook('expired', 'cs_test_order')->assertOk();
        $this->assertSame('pending', $order->refresh()->payment_status);
    }

    public function test_unknown_orders_and_events_are_acknowledged(): void
    {
        $this->webhook('checkout.session.completed', ['id' => 'cs_x', 'object' => 'checkout.session', 'metadata' => ['order_number' => 'C2C-UNKNOWN']])->assertOk();
        $this->webhook('checkout.session.completed', ['id' => 'cs_x', 'object' => 'checkout.session', 'metadata' => []])->assertOk();
        $this->webhook('charge.refunded', ['id' => 'ch_x', 'object' => 'charge', 'payment_intent' => 'pi_x', 'amount_refunded' => 5, 'metadata' => []])->assertOk();
        $this->webhook('customer.created', ['id' => 'cus_1', 'object' => 'customer'])->assertOk();

        $this->assertSame([], $this->stripe->requests);
    }

    public function test_stripe_retries_the_event_when_the_session_cannot_be_checked(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');
        $this->stripe->isDown = true;
        $this->sessionWebhook('completed', 'cs_test_order')->assertInternalServerError();
        $this->assertNull($order->refresh()->paid_at);

        $this->stripe->isDown = false;
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();
        $this->assertNotNull($order->refresh()->paid_at);
    }

    public function test_a_payment_just_past_the_reservation_is_accepted_while_stock_is_still_held(): void
    {
        $order = $this->stripeOrder(['stock_reserved_at' => now()->subMinutes(65)]);
        $this->stripe->pay('cs_test_order');

        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();

        $this->assertSame('paid', $order->refresh()->status);
        $this->assertSame(8, $this->stockOf($order));
    }

    public function test_a_payment_for_a_cancelled_order_is_refunded_once(): void
    {
        $order = $this->stripeOrder(['status' => 'cancelled', 'payment_status' => 'cancelled', 'stock_reserved_at' => null, 'stock_held' => false]);
        $this->stripe->pay('cs_test_order');

        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();

        $order->refresh();
        $this->assertSame('cancelled', $order->status);
        $this->assertNull($order->paid_at);
        $this->assertSame('refunded', $order->payment_status);
        $this->assertSame(2395, $order->refunded_cents);
        $this->assertStringContainsString('automatisch terugbetaald', $order->meta['attention']);
        $refund = $this->stripe->requestsTo('post /v1/refunds');
        $this->assertCount(1, $refund);
        $this->assertSame('pi_cs_test_order', $refund[0]['params']['payment_intent']);
        $this->assertEquals(2395, $refund[0]['params']['amount']);
        $this->assertSame("late-refund-{$order->number}-1", $refund[0]['idempotencyKey']);
        Mail::assertQueued(OrderRefundedMail::class, 1);
        Mail::assertNotQueued(OrderPaidMail::class);
    }

    public function test_a_failed_automatic_refund_stays_visible_and_is_retried(): void
    {
        $order = $this->stripeOrder(['status' => 'cancelled', 'payment_status' => 'cancelled', 'stock_reserved_at' => null, 'stock_held' => false]);
        $this->stripe->pay('cs_test_order');
        $this->stripe->failOn = 'refunds';

        $this->sessionWebhook('completed', 'cs_test_order')->assertInternalServerError();
        $order->refresh();
        $this->assertSame(0, $order->refunded_cents);
        $this->assertSame('pi_cs_test_order', $order->payment_intent_id);
        $this->assertStringContainsString('nog niet bevestigd', $order->meta['attention']);

        $this->stripe->failOn = null;
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();
        $this->assertSame(2395, $order->refresh()->refunded_cents);
    }

    public function test_refund_events_follow_the_refunds_at_stripe_and_not_their_own_amount(): void
    {
        $order = $this->paidStripeOrder();
        $this->stripe->refunds['re_1'] = ['id' => 're_1', 'object' => 'refund', 'status' => 'succeeded', 'amount' => 500, 'payment_intent' => 'pi_1'];

        $this->chargeRefunded(500);
        $this->chargeRefunded(500);
        $this->assertSame(500, $order->refresh()->refunded_cents);
        $this->assertSame('partially_refunded', $order->payment_status);

        $this->stripe->refunds['re_2'] = [...$this->stripe->refunds['re_1'], 'id' => 're_2', 'amount' => 1895];
        $this->chargeRefunded(2395);
        $this->chargeRefunded(500);
        $this->assertSame(2395, $order->refresh()->refunded_cents);
        $this->assertSame('refunded', $order->payment_status);
    }

    #[DataProvider('failedRefundEvents')]
    public function test_a_refund_that_fails_later_is_reversed_once_and_can_be_retried(string $event, string $status): void
    {
        $order = $this->paidStripeOrder();
        app(RefundOrderAction::class)->handle($order, 500, 'Deel');
        app(RefundOrderAction::class)->handle($order, 1895, 'Rest');
        $this->assertSame('refunded', $order->payment_status);

        $this->stripe->refunds['re_2']['status'] = $status;
        $this->webhook($event, $this->stripe->refunds['re_2'])->assertOk();

        $order->refresh();
        $this->assertSame(500, $order->refunded_cents);
        $this->assertSame('partially_refunded', $order->payment_status);
        $this->assertStringContainsString('re_2 van € 18,95 is mislukt', $order->meta['attention']);

        // A repeated event and a late charge event with the old total change nothing.
        $order->forceFill(['meta' => [...$order->meta, 'attention' => null]])->save();
        $this->webhook($event, $this->stripe->refunds['re_2'])->assertOk();
        $this->chargeRefunded(2395);
        $this->assertSame(500, $order->refresh()->refunded_cents);
        $this->assertNull($order->meta['attention']);

        app(RefundOrderAction::class)->handle($order, 1895, 'Opnieuw');
        $this->assertSame(2395, $order->refresh()->refunded_cents);
        $this->assertArrayHasKey('re_3', $this->stripe->refunds);
    }

    /**
     * @return list<array{string, string}>
     */
    public static function failedRefundEvents(): array
    {
        return [['refund.failed', 'failed'], ['refund.updated', 'failed'], ['charge.refund.updated', 'canceled']];
    }

    public function test_a_failed_full_refund_restores_the_paid_status(): void
    {
        $order = $this->paidStripeOrder();
        app(RefundOrderAction::class)->handle($order, 2395, 'Alles');
        $this->stripe->refunds['re_1']['status'] = 'failed';

        $this->webhook('refund.failed', $this->stripe->refunds['re_1'])->assertOk();

        $this->assertSame(0, $order->refresh()->refunded_cents);
        $this->assertSame('paid', $order->payment_status);
    }

    public function test_a_failed_automatic_refund_keeps_the_order_cancelled_and_flags_it(): void
    {
        $order = $this->stripeOrder(['status' => 'cancelled', 'payment_status' => 'cancelled', 'stock_reserved_at' => null, 'stock_held' => false]);
        $this->stripe->pay('cs_test_order');
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();
        $this->stripe->refunds['re_1']['status'] = 'failed';

        $this->webhook('refund.failed', $this->stripe->refunds['re_1'])->assertOk();

        $order->refresh();
        $this->assertSame(0, $order->refunded_cents);
        $this->assertSame('cancelled', $order->payment_status);
        $this->assertStringContainsString('Stripe-dashboard', $order->meta['attention']);
    }

    private function chargeRefunded(int $amountRefunded): void
    {
        $this->webhook('charge.refunded', ['id' => 'ch_1', 'object' => 'charge', 'payment_intent' => 'pi_1', 'metadata' => [], 'amount_refunded' => $amountRefunded])->assertOk();
    }
}
