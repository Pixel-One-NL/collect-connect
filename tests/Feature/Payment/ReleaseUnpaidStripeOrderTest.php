<?php

declare(strict_types=1);

namespace Tests\Feature\Payment;

use App\Domain\Order\Actions\CancelOrderAction;
use App\Domain\Order\Jobs\ReleaseUnpaidOrderStockJob;
use App\Models\Order;
use Illuminate\Support\Facades\Exceptions;
use Stripe\Exception\InvalidRequestException;

class ReleaseUnpaidStripeOrderTest extends StripeTestCase
{
    public function test_an_open_session_is_expired_before_the_stock_is_released(): void
    {
        $order = $this->expiredOrder();

        $this->assertSame(1, $this->release());

        $this->assertSame('expired', $this->stripe->sessions['cs_test_order']['status']);
        $this->assertSame('cancelled', $order->refresh()->status);
        $this->assertSame(10, $this->stockOf($order));
    }

    public function test_an_expired_session_is_released(): void
    {
        $order = $this->expiredOrder();
        $this->stripe->sessions['cs_test_order']['status'] = 'expired';

        $this->assertSame(1, $this->release());
        $this->assertSame('cancelled', $order->refresh()->status);
    }

    public function test_a_paid_session_settles_the_order(): void
    {
        $order = $this->expiredOrder();
        $this->stripe->pay('cs_test_order');

        $this->assertSame(0, $this->release());

        $this->assertSame('paid', $order->refresh()->status);
        $this->assertSame(8, $this->stockOf($order));
    }

    public function test_a_payment_during_the_release_keeps_the_stock(): void
    {
        Exceptions::fake();
        $order = $this->expiredOrder();
        $this->stripe->beforeRequest = function (string $method, string $path): void {
            if (str_ends_with($path, '/expire')) {
                $this->stripe->pay('cs_test_order');
            }
        };

        $this->assertSame(0, $this->release());
        $this->assertSame('pending_payment', $order->refresh()->status);

        $this->assertSame(0, $this->release());
        $this->assertSame('paid', $order->refresh()->status);
    }

    public function test_a_payment_still_processing_keeps_the_stock(): void
    {
        $order = $this->expiredOrder();
        $this->stripe->sessions['cs_test_order']['status'] = 'complete';
        $this->stripe->sessions['cs_test_order']['payment_intent'] = ['id' => 'pi_1', 'object' => 'payment_intent', 'status' => 'processing'];

        $this->assertSame(0, $this->release());
        $this->assertSame('pending_payment', $order->refresh()->status);
    }

    public function test_an_order_is_skipped_while_stripe_is_down_and_retried_later(): void
    {
        Exceptions::fake();
        $order = $this->expiredOrder();
        $other = Order::factory()->create(['stock_reserved_at' => now()->subMinutes(61)]);
        $this->stripe->isDown = true;

        $this->assertSame(1, $this->release(), 'Orders of other providers are still released.');
        $this->assertSame('cancelled', $other->refresh()->status);
        $this->assertSame('pending_payment', $order->refresh()->status);
        $this->assertSame(8, $this->stockOf($order));

        $this->stripe->isDown = false;
        $this->assertSame(1, $this->release());
        $this->assertSame('cancelled', $order->refresh()->status);
    }

    public function test_a_session_unknown_to_the_current_stripe_account_does_not_block_the_release(): void
    {
        Exceptions::fake();
        $order = $this->expiredOrder();
        $this->stripe->sessions = [];

        $this->assertSame(1, $this->release());

        $this->assertSame('cancelled', $order->refresh()->status);
        $this->assertSame(10, $this->stockOf($order));
        Exceptions::assertReported(InvalidRequestException::class);
    }

    public function test_an_admin_can_cancel_an_order_with_an_unknown_session(): void
    {
        Exceptions::fake();
        $order = $this->stripeOrder();
        $this->stripe->sessions = [];

        app(CancelOrderAction::class)->handle($order);

        $this->assertSame('cancelled', $order->refresh()->status);
    }

    public function test_an_order_without_a_session_is_released(): void
    {
        $order = $this->expiredOrder(['payment_provider' => null, 'payment_reference' => null]);

        $this->assertSame(1, $this->release());
        $this->assertSame('cancelled', $order->refresh()->status);
        $this->assertSame([], $this->stripe->requests);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function expiredOrder(array $attributes = []): Order
    {
        return $this->stripeOrder(['stock_reserved_at' => now()->subMinutes(61), ...$attributes]);
    }

    private function release(): int
    {
        return (new ReleaseUnpaidOrderStockJob)->handle()['released'];
    }
}
