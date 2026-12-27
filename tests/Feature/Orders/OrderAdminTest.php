<?php

declare(strict_types=1);

namespace Tests\Feature\Orders;

use App\Domain\Order\Actions\RefundOrderAction;
use App\Filament\Resources\Orders\Pages\ManageOrders;
use App\Mail\OrderShippedMail;
use App\Models\Order;
use App\Models\Part;
use App\Models\Product;
use App\Models\User;
use App\Models\Withdrawal;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Livewire\Livewire;
use Mockery\MockInterface;
use Tests\TestCase;

class OrderAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);
    }

    /** @param array<string, mixed> $attributes */
    private function product(array $attributes = []): Product
    {
        $part = Part::factory()->create();

        return Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, ...$attributes]);
    }

    /** @param array<string, mixed> $attributes */
    private function order(array $attributes = []): Order
    {
        $order = Order::factory()->paid()->create();
        $order->forceFill([
            'payment_status' => 'paid', 'sync_status' => 'disabled', 'stock_held' => true,
            'subtotal_cents' => 2000, 'shipping_cents' => 395, 'total_cents' => 2395, ...$attributes,
        ])->save();
        $order->items()->create(['product_id' => $this->product()->id, 'title' => 'Plate 1 x 1', 'color_name' => 'Rood', 'unit_price_cents' => 1000, 'quantity' => 2]);

        return $order;
    }

    public function test_table_shows_dutch_labels_and_filters_by_status(): void
    {
        $paid = $this->order();
        $flagged = $this->order(['payment_status' => 'refunded', 'fulfilment_status' => 'cancelled', 'meta' => ['attention' => 'Controleer Stripe']]);

        Livewire::test(ManageOrders::class)
            ->assertCanSeeTableRecords([$paid, $flagged])
            ->assertSee(['Betaald', 'Te verwerken', '23,95'])
            ->filterTable('payment_status', 'refunded')
            ->assertCanSeeTableRecords([$flagged])->assertCanNotSeeTableRecords([$paid])
            ->resetTableFilters()
            ->filterTable('fulfilment_status', 'unfulfilled')
            ->assertCanSeeTableRecords([$paid])->assertCanNotSeeTableRecords([$flagged])
            ->resetTableFilters()
            ->filterTable('attention')
            ->assertCanSeeTableRecords([$flagged])->assertCanNotSeeTableRecords([$paid]);
    }

    public function test_shipped_orders_that_still_hold_stock_can_be_found(): void
    {
        $forgotten = Order::factory()->create();
        $forgotten->forceFill(['shipped_at' => now(), 'stock_held' => true])->save();
        $processed = Order::factory()->create();
        $processed->forceFill(['shipped_at' => now(), 'stock_held' => false])->save();

        Livewire::test(ManageOrders::class)
            ->filterTable('stock_held')
            ->assertCanSeeTableRecords([$forgotten])
            ->assertCanNotSeeTableRecords([$processed]);
    }

    public function test_view_shows_the_complete_order(): void
    {
        $order = $this->order([
            'customer_note' => 'Graag stevig inpakken', 'payment_reference' => 'cs_live_1', 'refunded_cents' => 500, 'tracking_code' => '3SABC',
            'meta' => ['attention' => 'Bedrag klopt niet'],
            'billing_address' => ['name' => 'Boekhouding', 'line1' => 'Kerkweg', 'house_number' => '2', 'postal_code' => '1000', 'city' => 'Brussel', 'country_code' => 'BE'],
        ]);
        Withdrawal::factory()->create(['order_id' => $order->id, 'reference' => 'H-TEST1']);

        Livewire::test(ManageOrders::class)
            ->mountAction(TestAction::make('view')->table($order))
            ->assertActionMounted(TestAction::make('view')->table($order))
            ->assertMountedActionModalSee(['Bedrag klopt niet', 'Plate 1 x 1', 'Graag stevig inpakken', 'cs_live_1', '5,00', '3SABC', 'Kerkweg 2', 'H-TEST1', 'Hele bestelling', $order->shipping_line1]);
    }

    public function test_order_can_be_marked_as_shipped(): void
    {
        $order = $this->order();

        Livewire::test(ManageOrders::class)
            ->callAction(TestAction::make('ship')->table($order), ['tracking_code' => '3SABC', 'tracking_url' => 'ftp://example.com/x'])
            ->assertHasFormErrors(['tracking_url']);
        $this->assertNull($order->fresh()->shipped_at);

        Livewire::test(ManageOrders::class)
            ->callAction(TestAction::make('ship')->table($order), ['tracking_code' => '3SABC', 'tracking_url' => 'https://postnl.example/3SABC'])
            ->assertHasNoFormErrors()
            ->assertNotified('Bestelling gemarkeerd als verzonden')
            ->assertActionHidden(TestAction::make('ship')->table($order));
        $this->assertNotNull($order->fresh()->shipped_at);
        Mail::assertQueued(OrderShippedMail::class, 1);
    }

    public function test_refund_defaults_to_the_open_amount_and_passes_cents(): void
    {
        $order = $this->order(['refunded_cents' => 395]);
        $this->mock(RefundOrderAction::class, fn (MockInterface $mock) => $mock->shouldReceive('handle')->once()
            ->withArgs(fn (Order $given, int $cents, string $reason): bool => $given->is($order) && $cents === 1999 && $reason === 'Retour')->andReturn($order));

        Livewire::test(ManageOrders::class)
            ->mountAction(TestAction::make('refund')->table($order))
            ->assertSchemaStateSet(['amount' => '20.00'])
            ->assertMountedActionModalSee('echt geld')
            ->setActionData(['amount' => '19.99', 'reason' => 'Retour'])
            ->callMountedAction()
            ->assertHasNoFormErrors()
            ->assertNotified('Terugbetaling verwerkt');
    }

    public function test_refund_requires_a_reason_and_a_valid_amount(): void
    {
        $order = $this->order();
        $this->mock(RefundOrderAction::class, fn (MockInterface $mock) => $mock->shouldNotReceive('handle'));

        foreach (['23.96', '0', '1.005'] as $amount) {
            Livewire::test(ManageOrders::class)
                ->callAction(TestAction::make('refund')->table($order), ['amount' => $amount, 'reason' => ''])
                ->assertHasFormErrors(['amount', 'reason' => 'required']);
        }
    }

    public function test_a_refused_action_is_shown_as_notification(): void
    {
        $order = $this->order();
        $this->mock(RefundOrderAction::class, fn (MockInterface $mock) => $mock->shouldReceive('handle')->once()
            ->andThrow(ValidationException::withMessages(['amount' => 'Stripe weigert dit.'])));

        Livewire::test(ManageOrders::class)
            ->callAction(TestAction::make('refund')->table($order), ['amount' => '1.00', 'reason' => 'Retour'])
            ->assertNotified('Niet gelukt');
    }

    public function test_actions_are_only_visible_when_valid(): void
    {
        $visible = [
            [$this->order(), ['ship', 'refund', 'releaseHold']],
            [$this->order(['paid_at' => null, 'status' => 'pending_payment', 'payment_status' => 'pending', 'stock_reserved_at' => now()]), ['cancel']],
            [$this->order(['refunded_cents' => 2395, 'payment_status' => 'refunded', 'stock_held' => false]), ['cancel']],
            [$this->order(['status' => 'cancelled', 'refunded_cents' => 2395, 'stock_held' => false]), []],
            [$this->order(['sync_status' => 'failed', 'stock_held' => false]), ['ship', 'refund', 'retry']],
            [$this->order(['sync_status' => 'synced', 'bricqer_order_id' => '12']), ['refund', 'reconcile']],
        ];

        $page = Livewire::test(ManageOrders::class);
        foreach ($visible as [$order, $actions]) {
            foreach (['ship', 'refund', 'releaseHold', 'cancel', 'retry', 'reconcile'] as $name) {
                $action = TestAction::make($name)->table($order);
                in_array($name, $actions, true) ? $page->assertActionVisible($action) : $page->assertActionHidden($action);
            }
        }
    }

    public function test_hold_can_be_released_and_unpaid_order_cancelled(): void
    {
        $paid = $this->order();
        $unpaid = $this->order(['paid_at' => null, 'status' => 'pending_payment', 'payment_status' => 'pending', 'stock_reserved_at' => now()]);

        Livewire::test(ManageOrders::class)
            ->callAction(TestAction::make('releaseHold')->table($paid))->assertNotified('Reservering opgeheven')
            ->callAction(TestAction::make('cancel')->table($unpaid))->assertNotified('Bestelling geannuleerd');

        $this->assertFalse($paid->fresh()->stock_held);
        $this->assertSame('cancelled', $unpaid->fresh()->status);
    }
}
