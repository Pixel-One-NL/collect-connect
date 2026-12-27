<?php

declare(strict_types=1);

namespace Tests\Feature\Payment;

use App\Models\Color;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Part;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Testing\TestResponse;
use Stripe\ApiRequestor;
use Stripe\WebhookSignature;
use Tests\TestCase;

abstract class StripeTestCase extends TestCase
{
    use RefreshDatabase;

    protected FakeStripe $stripe;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeSecond();
        config([
            'payment.default' => 'stripe',
            'services.stripe.secret' => 'sk_test_fake',
            'services.stripe.webhook_secret' => 'whsec_fake',
            'orders.reservation_ttl_minutes' => 60,
            'bricqer.orders_enabled' => false,
        ]);
        $this->stripe = new FakeStripe;
        ApiRequestor::setHttpClient($this->stripe);
        Mail::fake();
    }

    protected function tearDown(): void
    {
        ApiRequestor::setHttpClient(null);
        parent::tearDown();
    }

    /**
     * An order of two pieces with an open Checkout Session, taken from a stock of ten.
     *
     * @param  array<string, mixed>  $attributes
     */
    protected function stripeOrder(array $attributes = []): Order
    {
        $order = Order::factory()->create();
        $order->forceFill([
            'payment_provider' => 'stripe',
            'payment_reference' => 'cs_test_order',
            'payment_status' => 'pending',
            'stock_held' => true,
            'subtotal_cents' => 2000,
            'shipping_cents' => 395,
            'total_cents' => 2395,
            'meta' => ['redirect_url' => 'https://checkout.stripe.com/c/pay/cs_test_order', 'payment_attempt' => ['number' => 1, 'expires_at' => now()->addMinutes(45)->timestamp]],
            ...$attributes,
        ])->save();

        $product = Product::factory()->for(Part::factory(), 'productable')->create(['color_id' => Color::factory(), 'stock' => 8, 'bricqer_stock' => 10, 'price' => 1000]);
        OrderItem::query()->create(['order_id' => $order->id, 'product_id' => $product->id, 'title' => 'Brick', 'unit_price_cents' => 1000, 'quantity' => 2]);

        if ($order->payment_reference !== null) {
            $this->stripe->addSession($order);
        }

        return $order;
    }

    protected function paidStripeOrder(): Order
    {
        return $this->stripeOrder(['status' => 'paid', 'payment_status' => 'paid', 'paid_at' => now(), 'stock_reserved_at' => null, 'payment_intent_id' => 'pi_1']);
    }

    protected function stockOf(Order $order): int
    {
        return Product::query()->findOrFail($order->items()->sole()->product_id)->stock;
    }

    /**
     * @param  array<string, mixed>  $object
     */
    protected function webhook(string $type, array $object, string $secret = 'whsec_fake'): TestResponse
    {
        $payload = json_encode(['id' => 'evt_1', 'object' => 'event', 'type' => $type, 'data' => ['object' => $object]], JSON_THROW_ON_ERROR);

        return $this->call('POST', route('api.stripe.webhook'), server: [
            'HTTP_STRIPE_SIGNATURE' => WebhookSignature::generateSignatureHeader($payload, $secret),
            'CONTENT_TYPE' => 'application/json',
        ], content: $payload);
    }

    /** Deliver an event about a session in the state it currently has at Stripe. */
    protected function sessionWebhook(string $type, string $sessionId): TestResponse
    {
        return $this->webhook("checkout.session.{$type}", $this->stripe->sessions[$sessionId]);
    }
}
