<?php

declare(strict_types=1);

namespace Tests\Feature\Payment;

use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Models\Color;
use App\Models\Order;
use App\Models\Part;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Services\CartService;
use Inertia\Testing\AssertableInertia;

class StripeCheckoutTest extends StripeTestCase
{
    public function test_the_session_contains_the_order_and_its_limits(): void
    {
        $order = $this->stripeOrder(['payment_reference' => null, 'meta' => null, 'payment_method' => 'bancontact']);

        $payment = app(StripePaymentGateway::class)->initiate($order);

        $this->assertSame('stripe', $payment->provider);
        $this->assertSame('cs_test_1', $payment->reference);
        $request = $this->stripe->requestsTo('post /v1/checkout/sessions')[0];
        $params = $request['params'];
        $metadata = ['order_id' => (string) $order->id, 'order_number' => $order->number];
        $this->assertSame("checkout-{$order->number}-1", $request['idempotencyKey']);
        $this->assertSame('payment', $params['mode']);
        $this->assertSame('nl', $params['locale']);
        $this->assertSame(['bancontact'], $params['payment_method_types']);
        $this->assertSame($order->email, $params['customer_email']);
        $this->assertSame($order->number, $params['client_reference_id']);
        $this->assertSame($metadata, $params['metadata']);
        $this->assertSame($metadata, $params['payment_intent_data']['metadata']);
        $this->assertEquals(now()->addMinutes(45)->timestamp, $params['expires_at']);
        $this->assertSame(route('checkout.confirmation', $order).'?session_id={CHECKOUT_SESSION_ID}', $params['success_url']);
        $this->assertSame(route('checkout.confirmation', $order), $params['cancel_url']);
        $this->assertSame(["Bestelling {$order->number}", "Verzending: {$order->shipping_method_name}"], array_column(array_column(array_column($params['line_items'], 'price_data'), 'product_data'), 'name'));
        $this->assertEquals([2000, 395], array_column(array_column($params['line_items'], 'price_data'), 'unit_amount'));
        $this->assertSame(['eur', 'eur'], array_column(array_column($params['line_items'], 'price_data'), 'currency'));
    }

    public function test_free_shipping_adds_no_line(): void
    {
        $order = $this->stripeOrder(['payment_reference' => null, 'shipping_cents' => 0, 'total_cents' => 2000]);

        app(StripePaymentGateway::class)->initiate($order);

        $this->assertCount(1, $this->stripe->requestsTo('post /v1/checkout/sessions')[0]['params']['line_items']);
    }

    public function test_checkout_sends_an_inertia_visit_to_stripe(): void
    {
        $payload = $this->fillCart();

        $this->post(route('checkout.store'), $payload, ['X-Inertia' => 'true'])
            ->assertStatus(409)
            ->assertHeader('X-Inertia-Location', 'https://checkout.stripe.com/c/pay/cs_test_1');

        $order = Order::query()->sole();
        $this->assertSame('stripe', $order->payment_provider);
        $this->assertSame('cs_test_1', $order->payment_reference);

        $this->post(route('checkout.store'), $payload)->assertRedirect('https://checkout.stripe.com/c/pay/cs_test_1');
        $this->assertSame(1, Order::query()->count());
        $this->assertCount(1, $this->stripe->requestsTo('post /v1/checkout/sessions'));
    }

    public function test_the_order_survives_an_unavailable_stripe_and_can_be_paid_later(): void
    {
        $payload = $this->fillCart();
        $this->stripe->isDown = true;

        $response = $this->post(route('checkout.store'), $payload);

        $order = Order::query()->sole();
        $response->assertRedirect(route('checkout.confirmation', $order))->assertSessionHasErrors('payment');
        $this->assertSame('pending_payment', $order->status);
        $this->get(route('checkout.confirmation', $order))->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('order.data.can_pay', true)->where('order.data.payment_method_label', 'iDEAL'));

        $this->stripe->isDown = false;
        $this->travel(2)->minutes();
        $this->post(route('checkout.confirmation.pay', $order))->assertRedirect('https://checkout.stripe.com/c/pay/cs_test_1');

        [$lost, $retry] = $this->stripe->requestsTo('post /v1/checkout/sessions');
        $this->assertSame($lost, $retry, 'A lost response must be retried with the same key and parameters.');
    }

    public function test_an_error_answered_by_stripe_is_retried_as_a_new_attempt(): void
    {
        $order = $this->stripeOrder(['payment_provider' => null, 'payment_reference' => null, 'meta' => null]);
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);
        $this->stripe->failOn = 'sessions';
        $this->post(route('checkout.confirmation.pay', $order))->assertSessionHasErrors('payment');

        $this->stripe->failOn = null;
        $this->post(route('checkout.confirmation.pay', $order))->assertRedirect('https://checkout.stripe.com/c/pay/cs_test_1');

        $this->assertSame(
            ["checkout-{$order->number}-1", "checkout-{$order->number}-2"],
            array_column($this->stripe->requestsTo('post /v1/checkout/sessions'), 'idempotencyKey'),
        );
    }

    public function test_resuming_reuses_the_open_session(): void
    {
        $user = User::factory()->create();
        $order = $this->stripeOrder(['user_id' => $user->id]);

        $this->actingAs($user)->post(route('checkout.confirmation.pay', $order), [], ['X-Inertia' => 'true'])
            ->assertStatus(409)
            ->assertHeader('X-Inertia-Location', 'https://checkout.stripe.com/c/pay/cs_test_order');

        $this->assertCount(0, $this->stripe->requestsTo('post /v1/checkout/sessions'));
    }

    public function test_resuming_after_an_expired_session_starts_a_new_one_within_the_reservation(): void
    {
        $order = $this->stripeOrder(['stock_reserved_at' => now()->subMinutes(20), 'payment_status' => 'expired']);
        $this->stripe->sessions['cs_test_order']['status'] = 'expired';
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->post(route('checkout.confirmation.pay', $order))->assertRedirect('https://checkout.stripe.com/c/pay/cs_test_2');

        $order->refresh();
        $this->assertSame('cs_test_2', $order->payment_reference);
        $this->assertSame('pending', $order->payment_status);
        $request = $this->stripe->requestsTo('post /v1/checkout/sessions')[0];
        $this->assertSame("checkout-{$order->number}-2", $request['idempotencyKey']);
        $this->assertEquals($order->paymentExpiresAt()->timestamp, $request['params']['expires_at']);
    }

    public function test_no_new_session_is_started_when_the_reservation_ends_too_soon(): void
    {
        $order = $this->stripeOrder(['stock_reserved_at' => now()->subMinutes(50)]);
        $this->stripe->sessions['cs_test_order']['status'] = 'expired';
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->post(route('checkout.confirmation.pay', $order))
            ->assertRedirect(route('checkout.confirmation', $order))
            ->assertSessionHasErrors('payment');

        $this->assertCount(0, $this->stripe->requestsTo('post /v1/checkout/sessions'));
    }

    public function test_resuming_a_paid_session_settles_the_order_instead(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->post(route('checkout.confirmation.pay', $order))->assertRedirect(route('checkout.confirmation', $order))->assertSessionHasNoErrors();

        $this->assertSame('paid', $order->refresh()->status);
    }

    public function test_only_the_customer_can_resume_and_only_a_payable_order(): void
    {
        $order = $this->stripeOrder();
        $this->post(route('checkout.confirmation.pay', $order))->assertForbidden();

        $order->forceFill(['status' => 'cancelled'])->save();
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);
        $this->post(route('checkout.confirmation.pay', $order))->assertSessionHasErrors('payment');

        $this->assertSame([], $this->stripe->requests);
    }

    public function test_an_order_cancelled_while_the_session_is_created_gets_no_payable_session(): void
    {
        $order = $this->stripeOrder(['payment_provider' => null, 'payment_reference' => null, 'meta' => null]);
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);
        $this->stripe->beforeRequest = fn (string $method, string $path) => $path === '/v1/checkout/sessions'
            ? Order::query()->whereKey($order->id)->update(['status' => 'cancelled'])
            : null;

        $this->post(route('checkout.confirmation.pay', $order))->assertRedirect(route('checkout.confirmation', $order));

        $this->assertSame('expired', $this->stripe->sessions['cs_test_1']['status']);
        $this->assertNull($order->refresh()->payment_reference);
    }

    public function test_the_confirmation_page_settles_a_payment_before_the_webhook_arrives(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->get(route('checkout.confirmation', ['order' => $order, 'session_id' => 'cs_test_order']))
            ->assertInertia(fn (AssertableInertia $page) => $page->where('order.data.payment_status', 'paid')->where('order.data.can_pay', false));
        $this->sessionWebhook('completed', 'cs_test_order')->assertOk();

        $this->assertSame('paid', $order->refresh()->status);
    }

    public function test_the_confirmation_page_ignores_sessions_of_other_orders(): void
    {
        $order = $this->stripeOrder();
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->get(route('checkout.confirmation', ['order' => $order, 'session_id' => 'cs_test_other']))->assertOk();
        $this->get(route('checkout.confirmation', ['order' => $order, 'session_id' => ['cs_test_order']]))->assertOk();

        $this->assertSame([], $this->stripe->requests);
    }

    public function test_the_confirmation_page_works_while_stripe_is_down(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->isDown = true;
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->get(route('checkout.confirmation', ['order' => $order, 'session_id' => 'cs_test_order']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('order.data.can_pay', true));
    }

    public function test_resuming_an_unknown_session_starts_a_new_one(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->sessions = [];
        $this->withSession(['checkout.placed_order_ids' => [$order->id]]);

        $this->post(route('checkout.confirmation.pay', $order))->assertRedirect('https://checkout.stripe.com/c/pay/cs_test_1');

        $this->assertSame('cs_test_1', $order->refresh()->payment_reference);
    }

    public function test_returning_in_another_browser_shows_the_result_without_order_details(): void
    {
        $order = $this->stripeOrder();
        $this->stripe->pay('cs_test_order');

        $this->get(route('checkout.confirmation', ['order' => $order, 'session_id' => 'cs_test_order']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('checkout/payment-status')
                ->where('number', $order->number)->where('status', 'paid')->missing('order')->missing('canCreateAccount'))
            ->assertDontSee($order->email)
            ->assertDontSee($order->shipping_postal_code);

        $this->assertSame('paid', $order->refresh()->status);
        $this->get(route('checkout.confirmation', $order))->assertForbidden();
        $this->get(route('checkout.confirmation', ['order' => $order, 'session_id' => 'cs_test_other']))->assertForbidden();
        $this->post(route('checkout.confirmation.pay', ['order' => $order, 'session_id' => 'cs_test_order']))->assertForbidden();
    }

    /**
     * @return array<string, mixed>
     */
    private function fillCart(): array
    {
        $shipping = ShippingMethod::query()->create([
            'bricqer_id' => 1, 'name' => 'PostNL', 'is_active' => true, 'country_regions' => ['NL' => 'NL'],
            'rate_bands' => [['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 1000, 'price' => '3.95']],
        ]);
        $product = Product::factory()->for(Part::factory()->create(['weight_grams' => 1]), 'productable')
            ->create(['color_id' => Color::factory(), 'stock' => 10, 'price' => 250]);
        app(CartService::class)->addItem($product, 2);

        return [
            'name' => 'Klant', 'email' => 'klant@example.com', 'line1' => 'Straat 1', 'postal_code' => '1234AB', 'city' => 'Amsterdam',
            'country_code' => 'NL', 'shipping_method_id' => $shipping->id, 'payment_method' => 'ideal', 'accept_terms' => true,
        ];
    }
}
