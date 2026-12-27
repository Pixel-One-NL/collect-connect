<?php

declare(strict_types=1);

namespace Tests\Feature\Integrations\Bricqer;

use App\Domain\Bricqer\Services\BricqerOrderService;
use App\Domain\Order\Actions\MarkOrderShippedAction;
use App\Integrations\Bricqer\Requests\Commerce\CreateContactRequest;
use App\Integrations\Bricqer\Requests\Commerce\CreateOrderRequest;
use App\Integrations\Bricqer\Requests\Commerce\GetCountriesRequest;
use App\Integrations\Bricqer\Requests\Commerce\GetDocumentRequest;
use App\Integrations\Bricqer\Requests\Commerce\GetOrderRequest;
use App\Integrations\Bricqer\Requests\Commerce\GetShippingMethodsRequest;
use App\Integrations\Bricqer\Requests\Commerce\ListOrdersRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ShippingMethod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Saloon\Http\Faking\MockResponse;
use Saloon\Laravel\Facades\Saloon;
use Tests\TestCase;

class OrderFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['bricqer.domain' => 'test.bricqer.com', 'bricqer.api_key' => 'fake', 'bricqer.orders_enabled' => true, 'bricqer.marketplace' => 'Collect2Connect']);
    }

    public function test_export_uses_exact_sources_and_repeated_export_does_not_create_duplicates(): void
    {
        $mock = Saloon::fake([
            CreateContactRequest::class => MockResponse::make(['id' => 55]),
            CreateOrderRequest::class => MockResponse::make(['meta_id' => '99']),
            GetOrderRequest::class => MockResponse::make(['id' => 99, 'status' => 'PAID']),
        ]);
        $order = $this->order();
        $service = app(BricqerOrderService::class);
        $service->export($order);
        $service->export($order->refresh());
        $mock->assertSentCount(3);
        $mock->assertSent(function (\Saloon\Http\Request $request): bool {
            if (! $request instanceof CreateOrderRequest) {
                return false;
            }
            $body = $request->body()->all();

            return $body['contact'] === 55 && $body['send_invoice_email'] === false && $body['paid'] === true
                && $body['batches'][0]['items'][0]['definition_id'] === 123
                && $body['batches'][0]['items'][0]['price'] === '2.50'
                && $body['invoice_lines'][0]['amount'] === '3.95';
        });
        $this->assertSame('99', $order->refresh()->bricqer_order_id);
        $this->assertSame('synced', $order->sync_status);
    }

    public function test_cancelled_and_manually_handled_orders_are_never_exported(): void
    {
        $fake = Saloon::fake([]);
        $order = $this->order();

        foreach ([['status' => 'cancelled', 'sync_status' => 'pending'], ['status' => 'paid', 'sync_status' => 'disabled']] as $attributes) {
            $order->forceFill($attributes)->save();
            app(BricqerOrderService::class)->export($order);
            $this->assertNull($order->refresh()->bricqer_order_id);
        }

        $fake->assertNothingSent();
    }

    public function test_ambiguous_submission_reconciles_instead_of_posting_again(): void
    {
        $order = $this->order();
        $order->forceFill(['sync_status' => 'ambiguous'])->save();
        $mock = Saloon::fake([
            ListOrdersRequest::class => MockResponse::make(['results' => [['id' => 77]], 'next' => null]),
            GetOrderRequest::class => MockResponse::make(['id' => 77, 'status' => 'PAID', 'order' => json_encode([
                'custom_marketplace_order_id' => $order->number, 'custom_marketplace' => config('bricqer.marketplace'),
            ])]),
        ]);
        app(BricqerOrderService::class)->export($order);
        $this->assertSame('77', $order->refresh()->bricqer_order_id);
        $mock->assertNotSent(CreateOrderRequest::class);
    }

    public function test_unknown_creation_result_never_blindly_reposts(): void
    {
        $order = $this->order();
        $order->forceFill(['sync_status' => 'ambiguous'])->save();
        $mock = Saloon::fake([ListOrdersRequest::class => MockResponse::make(['results' => [], 'next' => null])]);
        app(BricqerOrderService::class)->export($order);
        $this->assertSame('ambiguous', $order->refresh()->sync_status);
        $mock->assertNotSent(CreateOrderRequest::class);
    }

    public function test_payload_has_the_payment_label_and_no_attention_by_default(): void
    {
        $order = $this->order();
        $order->forceFill(['payment_method' => 'ideal', 'customer_note' => 'Graag snel'])->save();
        $payload = app(BricqerOrderService::class)->payload($order);

        $this->assertSame('iDEAL', $payload['payment_method']);
        $this->assertSame('Collect2Connect '.$order->number."\nOpmerking klant: Graag snel", $payload['remarks']);
        $this->assertFalse($payload['batches'][0]['items'][0]['requires_attention']);
        $this->assertDoesNotMatchRegularExpression('/test payment|simulated|staging/i', (string) json_encode($payload));
    }

    public function test_separate_billing_is_exported_in_the_remarks_with_an_attention_flag(): void
    {
        $order = $this->order();
        $order->forceFill([
            'billing_address' => [...$order->billing_address, 'company' => 'Bouw BV', 'vat_number' => 'NL123456789B01', 'city' => 'Rotterdam'],
            'customer_note' => str_repeat('é', 300),
        ])->save();
        $payload = app(BricqerOrderService::class)->payload($order);
        $item = $payload['batches'][0]['items'][0];

        $this->assertStringContainsString('Afwijkend factuuradres: Bouw BV, btw NL123456789B01, Test Buyer, Street 1, 1234AB Rotterdam, NL', $payload['remarks']);
        $this->assertSame(255, mb_strlen($payload['remarks']));
        $this->assertTrue($item['requires_attention']);
        $this->assertStringContainsString('Rotterdam', $item['comment']);
        $this->assertStringContainsString(str_repeat('é', 300), $item['comment']);
    }

    public function test_missing_bricqer_ids_still_block_the_export(): void
    {
        $order = $this->order();
        ShippingMethod::query()->update(['country_ids' => []]);
        $this->expectException(RuntimeException::class);
        app(BricqerOrderService::class)->payload($order);
    }

    public function test_status_tracking_and_invoice_are_exposed_without_changing_payment(): void
    {
        $order = $this->order();
        $order->forceFill(['bricqer_order_id' => '99'])->save();
        Saloon::fake([GetOrderRequest::class => MockResponse::make([
            'id' => 99, 'status' => 'SHIPPED', 'shipment' => ['tracking_code' => 'TRACK', 'track_trace_url' => 'https://example.org/track', 'provider_id' => 'postnl'],
            'invoice_set' => [['invoice_type' => 'standard', 'document' => 88]],
        ])]);
        $this->mock(MarkOrderShippedAction::class)->shouldReceive('handle')->once()
            ->with(Mockery::type(Order::class), 'TRACK', 'https://example.org/track')
            ->andReturnUsing(function (Order $order): Order {
                $order->forceFill(['fulfilment_status' => 'shipped', 'shipped_at' => now()])->save();

                return $order;
            });
        app(BricqerOrderService::class)->sync($order);
        app(BricqerOrderService::class)->sync($order->refresh());
        $this->assertSame('shipped', $order->refresh()->fulfilment_status);
        $this->assertSame('paid', $order->status);
        $this->assertSame('TRACK', $order->tracking_code);
        $this->assertSame(88, $order->invoice_document_id);
    }

    public function test_a_failed_shipped_mail_is_retried_on_the_next_sync(): void
    {
        $order = $this->order();
        $order->forceFill(['bricqer_order_id' => '99', 'fulfilment_status' => 'packed'])->save();
        Saloon::fake([GetOrderRequest::class => MockResponse::make(['id' => 99, 'status' => 'COMPLETED'])]);
        $this->mock(MarkOrderShippedAction::class)->shouldReceive('handle')->twice()
            ->andReturnUsing(fn () => throw new RuntimeException('Queue down'), function (Order $order): Order {
                $order->forceFill(['fulfilment_status' => 'shipped', 'shipped_at' => now()])->save();

                return $order;
            });
        try {
            app(BricqerOrderService::class)->sync($order);
            $this->fail('Expected the shipped action to fail.');
        } catch (RuntimeException) {
            $this->assertSame('packed', $order->refresh()->fulfilment_status);
        }
        app(BricqerOrderService::class)->sync($order);
        $this->assertSame('completed', $order->refresh()->fulfilment_status);
    }

    /** @return array<string, array{array<string, mixed>, string, string}> */
    public static function localStatuses(): array
    {
        return [
            'shipped is not set back' => [['fulfilment_status' => 'shipped', 'shipped_at' => '2026-12-01'], 'PROCESSING', 'shipped'],
            'shipped is not cancelled' => [['fulfilment_status' => 'shipped', 'shipped_at' => '2026-12-01'], 'CANCELLED', 'shipped'],
            'shipped progresses' => [['fulfilment_status' => 'shipped', 'shipped_at' => '2026-12-01'], 'COMPLETED', 'completed'],
            'shipped before shipped_at existed' => [['fulfilment_status' => 'shipped'], 'SHIPPED', 'shipped'],
            'refunded is not reopened' => [['fulfilment_status' => 'cancelled', 'refunded_cents' => 1000, 'total_cents' => 1000], 'READY', 'cancelled'],
            'cancelled order is not mailed' => [['status' => 'cancelled', 'fulfilment_status' => 'unfulfilled'], 'SHIPPED', 'shipped'],
            'partly refunded follows Bricqer' => [['fulfilment_status' => 'unfulfilled', 'refunded_cents' => 100, 'total_cents' => 1000], 'READY', 'processing'],
        ];
    }

    /** @param array<string, mixed> $attributes */
    #[DataProvider('localStatuses')]
    public function test_local_status_only_moves_forward(array $attributes, string $remote, string $expected): void
    {
        $order = $this->order();
        $order->forceFill(['bricqer_order_id' => '99', 'tracking_code' => 'LOCAL', 'tracking_url' => 'https://example.org/local', ...$attributes])->save();
        Saloon::fake([GetOrderRequest::class => MockResponse::make(['id' => 99, 'status' => $remote])]);
        $this->mock(MarkOrderShippedAction::class)->shouldNotReceive('handle');

        app(BricqerOrderService::class)->sync($order);

        $this->assertSame($expected, $order->refresh()->fulfilment_status);
        $this->assertSame($remote, $order->bricqer_status);
        $this->assertSame('LOCAL', $order->tracking_code);
        $this->assertSame('https://example.org/local', $order->tracking_url);
        $this->assertSame($remote === 'CANCELLED', $order->sync_error !== null);
    }

    public function test_invoice_download_requires_owner_and_real_document(): void
    {
        $order = $this->order();
        $owner = User::factory()->create();
        $order->forceFill(['user_id' => $owner->id, 'invoice_document_id' => 88])->save();
        Saloon::fake([GetDocumentRequest::class => MockResponse::make('%PDF-test')]);
        $this->actingAs(User::factory()->create())->get(route('account.orders.invoice', $order))->assertForbidden();
        $this->actingAs($owner)->get(route('account.orders.invoice', $order))->assertOk()->assertSee('%PDF-test');
    }

    public function test_shipping_import_keeps_all_bands_and_old_rates_on_failure(): void
    {
        Saloon::fake([
            GetCountriesRequest::class => MockResponse::make([['id' => 1, 'country_code' => 'NL', 'shipping_code' => 'NL']]),
            GetShippingMethodsRequest::class => MockResponse::make([['id' => 3, 'name' => 'Post', 'costs' => [
                ['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 100, 'price' => '3.95'],
                ['shipping_code' => 'NL', 'weight_min' => 101, 'weight_max' => 2000, 'price' => '6.95'],
            ]]]),
        ]);
        $this->artisan('bricqer:sync-shipping-methods')->assertSuccessful();
        $this->assertCount(2, ShippingMethod::query()->firstOrFail()->rate_bands);
        Saloon::fake([GetCountriesRequest::class => MockResponse::make([], 403)]);
        $this->artisan('bricqer:sync-shipping-methods')->assertFailed();
        $this->assertCount(2, ShippingMethod::query()->firstOrFail()->rate_bands);
    }

    public function test_shipping_import_leaves_manual_methods_alone(): void
    {
        $linked = ShippingMethod::factory()->create(['bricqer_id' => 3]);
        $manual = ShippingMethod::factory()->create();
        $removed = ShippingMethod::factory()->imported()->create(['bricqer_id' => 4]);
        Saloon::fake([
            GetCountriesRequest::class => MockResponse::make([['id' => 1, 'country_code' => 'NL', 'shipping_code' => 'NL']]),
            GetShippingMethodsRequest::class => MockResponse::make([['id' => 3, 'name' => 'Post', 'costs' => [
                ['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 100, 'price' => '99.00'],
            ]]]),
        ]);
        $this->artisan('bricqer:sync-shipping-methods')->assertSuccessful();

        $this->assertSame('6.95', $linked->fresh()->rate_bands[0]['price']);
        $this->assertTrue($linked->fresh()->is_active);
        $this->assertTrue($manual->fresh()->is_active);
        $this->assertFalse($removed->fresh()->is_active);
        $this->assertDatabaseCount('shipping_methods', 3);
    }

    private function order(): Order
    {
        $shipping = ShippingMethod::query()->create(['bricqer_id' => 3, 'name' => 'Post', 'country_ids' => ['NL' => 1]]);
        $address = ['name' => 'Test Buyer', 'line1' => 'Street', 'house_number' => '1', 'postal_code' => '1234AB', 'city' => 'Amsterdam', 'country_code' => 'NL'];
        $order = Order::factory()->paid()->create(['shipping_method_id' => $shipping->id]);
        $order->forceFill(['shipping_address' => $address, 'billing_address' => $address, 'stock_held' => true, 'payment_status' => 'paid'])->save();
        OrderItem::query()->create(['order_id' => $order->id, 'title' => 'Brick', 'unit_price_cents' => 250, 'quantity' => 2, 'source_allocations' => [['definition_id' => 123, 'quantity' => 2]]]);

        return $order;
    }
}
