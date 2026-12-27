<?php

declare(strict_types=1);

namespace Tests\Feature\Orders;

use App\Domain\Bricqer\Jobs\SyncBricqerInventoryJob;
use App\Domain\Order\Actions\CancelOrderAction;
use App\Domain\Order\Actions\MarkOrderShippedAction;
use App\Domain\Order\Actions\ReleaseStockHoldAction;
use App\Domain\Order\Actions\ReleaseUnpaidOrderAction;
use App\Domain\Product\Services\StockService;
use App\Mail\OrderShippedMail;
use App\Models\Color;
use App\Models\Order;
use App\Models\Part;
use App\Models\Product;
use Closure;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Validation\ValidationException;
use Mockery\MockInterface;
use Tests\TestCase;

class OrderActionsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Queue::fake();
        Mail::fake();
    }

    /** Ten pieces in Bricqer, three of them held by an order. */
    private function product(): Product
    {
        $part = Part::factory()->create(['bricklink_id' => '3001']);

        return Product::factory()->create([
            'productable_type' => $part->getMorphClass(), 'productable_id' => $part->id,
            'color_id' => Color::factory()->create(['bricklink_color_id' => '5'])->id, 'stock' => 7, 'bricqer_stock' => 10,
            'source_definitions' => [['definition_id' => 123, 'quantity' => 10]],
        ]);
    }

    /** @param array<string, mixed> $attributes */
    private function order(Product $product, array $attributes = []): Order
    {
        $order = Order::factory()->paid()->create();
        $order->forceFill(['stock_held' => true, 'payment_status' => 'paid', 'sync_status' => 'disabled', ...$attributes])->save();
        $order->items()->create([
            'product_id' => $product->id, 'title' => 'Brick', 'unit_price_cents' => 10,
            'quantity' => 3, 'source_allocations' => [['definition_id' => 123, 'quantity' => 3]],
        ]);

        return $order;
    }

    private function sync(int $quantity): void
    {
        (new class($quantity) extends SyncBricqerInventoryJob
        {
            public function __construct(private int $quantity) {}

            protected function consolidate(): array
            {
                return [[
                    'item_type' => 'P', 'item_id' => '3001', 'color_id' => '5',
                    'stock' => $this->quantity, 'price' => 10, 'definition_id' => '123',
                    'title' => 'Brick', 'definitions' => [123 => $this->quantity],
                ]];
            }
        })->handle();
    }

    private function assertRefused(Closure $callback): void
    {
        try {
            $callback();
            $this->fail('The action should have been refused.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('order', $exception->errors());
        }
    }

    public function test_shipping_stores_tracking_and_mails_once(): void
    {
        $order = $this->order($this->product());
        $action = app(MarkOrderShippedAction::class);

        $shipped = $action->handle($order, ' 3SABC ', 'https://postnl.example/3SABC');
        $action->handle($order, 'ANDERS');

        $this->assertNotNull($shipped->shipped_at);
        $this->assertSame(['shipped', '3SABC', 'https://postnl.example/3SABC'], array_values($order->fresh()->only(['fulfilment_status', 'tracking_code', 'tracking_url'])));
        Mail::assertQueued(OrderShippedMail::class, 1);
        Mail::assertQueued(OrderShippedMail::class, fn (OrderShippedMail $mail): bool => $mail->hasTo($order->email));
    }

    public function test_shipping_ignores_unsafe_tracking_urls_and_refuses_unpaid_or_cancelled_orders(): void
    {
        $product = $this->product();
        $this->assertNull(app(MarkOrderShippedAction::class)->handle($this->order($product), null, 'javascript:alert(1)')->tracking_url);

        foreach ([['paid_at' => null, 'status' => 'pending_payment'], ['status' => 'cancelled']] as $attributes) {
            $this->assertRefused(fn () => app(MarkOrderShippedAction::class)->handle($this->order($product, $attributes)));
        }
        Mail::assertQueued(OrderShippedMail::class, 1);
    }

    public function test_releasing_a_hold_never_raises_stock_and_matches_the_next_sync(): void
    {
        $product = $this->product();
        $order = app(ReleaseStockHoldAction::class)->handle($this->order($product, ['sync_status' => 'failed', 'sync_error' => 'x']));

        $this->assertFalse($order->stock_held);
        $this->assertSame('disabled', $order->sync_status);
        $this->assertSame([7, 7], [$product->fresh()->stock, $product->fresh()->bricqer_stock]);
        $this->assertSame([['definition_id' => 123, 'quantity' => 7]], $product->fresh()->source_definitions);

        // Bricqer deducted the three pieces itself.
        $this->sync(7);
        $this->assertSame(7, $product->fresh()->stock);
    }

    public function test_stock_stays_right_when_another_order_is_released_before_the_next_sync(): void
    {
        $product = $this->product();
        $first = $this->order($product);
        $product->forceFill(['stock' => 4])->save();
        $second = $this->order($product);

        app(ReleaseStockHoldAction::class)->handle($first);
        $this->assertSame(4, $product->fresh()->stock);

        DB::transaction(fn () => app(StockService::class)->release($second));
        $this->assertSame(7, $product->fresh()->stock);
    }

    public function test_releasing_after_a_sync_that_already_saw_the_deduction_recovers_on_the_next_sync(): void
    {
        $product = $this->product();
        $order = $this->order($product);
        $this->sync(7);
        $this->assertSame(4, $product->fresh()->stock);

        app(ReleaseStockHoldAction::class)->handle($order);
        $this->assertSame(4, $product->fresh()->stock);

        $this->sync(7);
        $this->assertSame(7, $product->fresh()->stock);
    }

    public function test_a_hold_is_only_released_for_paid_manual_orders_while_no_sync_runs(): void
    {
        $product = $this->product();
        foreach ([
            ['paid_at' => null, 'status' => 'pending_payment'], ['stock_held' => false], ['status' => 'cancelled'],
            ['bricqer_order_id' => '12'], ['sync_status' => 'pending'],
        ] as $attributes) {
            $this->assertRefused(fn () => app(ReleaseStockHoldAction::class)->handle($this->order($product, $attributes)));
        }

        $order = $this->order($product);
        $lock = Cache::lock(StockService::INTEGRATION_LOCK, 60);
        $lock->get();
        $this->assertRefused(fn () => app(ReleaseStockHoldAction::class)->handle($order));
        $lock->release();
        $this->assertTrue($order->fresh()->stock_held);
    }

    public function test_cancelling_an_unpaid_order_returns_its_stock(): void
    {
        $product = $this->product();
        $order = $this->order($product, ['paid_at' => null, 'status' => 'pending_payment', 'payment_status' => 'pending', 'stock_reserved_at' => now()]);

        $cancelled = app(CancelOrderAction::class)->handle($order);

        $this->assertSame(['cancelled', 'cancelled'], [$cancelled->status, $cancelled->payment_status]);
        $this->assertSame(10, $product->fresh()->stock);
    }

    public function test_an_unpaid_order_is_not_cancelled_when_its_payment_cannot_be_closed(): void
    {
        $order = $this->order($this->product(), ['paid_at' => null, 'status' => 'pending_payment', 'payment_provider' => 'stripe', 'stock_reserved_at' => now()]);

        $this->mock(ReleaseUnpaidOrderAction::class, fn (MockInterface $mock) => $mock->shouldReceive('handle')->once()->andReturnFalse());
        $this->assertRefused(fn () => app(CancelOrderAction::class)->handle($order));

        $this->mock(ReleaseUnpaidOrderAction::class, fn (MockInterface $mock) => $mock->shouldReceive('handle')->once()
            ->andThrow(new \Stripe\Exception\ApiConnectionException('offline')));
        $this->assertRefused(fn () => app(CancelOrderAction::class)->handle($order));
        $this->assertSame('pending_payment', $order->fresh()->status);
    }

    public function test_a_paid_order_is_only_cancelled_after_a_full_refund_and_before_shipping(): void
    {
        $product = $this->product();
        $refused = [
            [], ['refunded_cents' => 1],
            ['refunded_cents' => PHP_INT_MAX >> 40, 'shipped_at' => now()],
            ['refunded_cents' => PHP_INT_MAX >> 40, 'bricqer_order_id' => '12', 'sync_status' => 'synced'],
        ];
        foreach ($refused as $attributes) {
            $this->assertRefused(fn () => app(CancelOrderAction::class)->handle($this->order($product, ['stock_held' => false, ...$attributes])));
        }

        $order = $this->order($product);
        $order->forceFill(['refunded_cents' => $order->total_cents, 'payment_status' => 'refunded'])->save();
        $cancelled = app(CancelOrderAction::class)->handle($order);

        $this->assertSame(['cancelled', 'refunded', 'cancelled'], [$cancelled->status, $cancelled->payment_status, $cancelled->fulfilment_status]);
        $this->assertSame(10, $product->fresh()->stock);
        $this->assertRefused(fn () => app(CancelOrderAction::class)->handle($order));
    }
}
