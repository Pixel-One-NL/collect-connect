<?php

declare(strict_types=1);

namespace Tests\Feature\Withdrawal;

use App\Domain\Content\WithdrawalPeriod;
use App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals;
use App\Filament\Resources\Withdrawals\WithdrawalResource;
use App\Mail\WithdrawalNotificationMail;
use App\Mail\WithdrawalReceivedMail;
use App\Models\Order;
use App\Models\User;
use App\Models\Withdrawal;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;
use Livewire\Livewire;
use Tests\TestCase;

class WithdrawalTest extends TestCase
{
    use RefreshDatabase;

    private const STATEMENT = ['name' => 'Sanne', 'email' => 'sanne@example.com', 'order_number' => 'C2C-1', 'scope' => 'whole', 'items' => '', 'website' => ''];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['shop.contact.email' => 'service@example.test', 'shop.contact.return_address' => 'Retourstraat 1, 1000 AA Plaats']);
    }

    public function test_guest_withdraws_a_whole_order_and_gets_a_receipt_by_mail(): void
    {
        $this->travelTo('2026-07-01 12:05:09');
        $order = Order::factory()->paid()->create(['number' => 'C2C-1', 'email' => 'Sanne@example.com']);

        $this->submit(['order_number' => ' c2c-1 '])->assertRedirect(route('withdrawal.create'))->assertInertiaFlash('withdrawal.reference');

        $withdrawal = Withdrawal::query()->sole();
        $this->assertSame($order->id, $withdrawal->order_id);
        $this->assertNull($withdrawal->items);
        Mail::assertQueued(WithdrawalReceivedMail::class, function (WithdrawalReceivedMail $mail) use ($withdrawal): bool {
            $html = $mail->render();
            foreach ([$withdrawal->reference, 'C2C-1', '1 juli 2026 om 14:05:09 uur', 'de hele bestelling', 'Retourstraat 1'] as $expected) {
                $this->assertStringContainsString($expected, $html);
            }

            return $mail->hasTo('sanne@example.com');
        });
        Mail::assertQueued(WithdrawalNotificationMail::class, fn (WithdrawalNotificationMail $mail): bool => $mail->hasTo('service@example.test') && str_contains($mail->render(), $withdrawal->reference));
    }

    public function test_part_of_an_order_needs_the_items_and_they_are_mailed_as_plain_text(): void
    {
        $this->submit(['scope' => 'part'])->assertSessionHasErrors('items');

        $this->submit(['scope' => 'part', 'items' => "3024 rood, 2 stuks\n\n# [klik](https://evil.test) <b>x</b>"])->assertSessionHasNoErrors();

        Mail::assertQueued(WithdrawalReceivedMail::class, function (WithdrawalReceivedMail $mail): bool {
            $html = $mail->render();

            return str_contains($html, '3024 rood, 2 stuks') && ! str_contains($html, 'href="https://evil.test"') && str_contains($html, '&lt;b&gt;x&lt;/b&gt;');
        });
    }

    public function test_response_and_receipt_do_not_reveal_whether_the_order_exists(): void
    {
        $this->travelTo('2026-07-01 12:00:00');
        Order::factory()->paid()->create(['number' => 'C2C-1', 'email' => 'someone-else@example.com']);
        Order::factory()->paid()->create(['number' => 'C2C-2', 'email' => 'sanne@example.com']);

        $receipts = [];
        foreach (['C2C-1', 'C2C-2', 'C2C-404'] as $number) {
            $this->submit(['order_number' => $number])->assertRedirect(route('withdrawal.create'))->assertSessionHasNoErrors();
            $withdrawal = Withdrawal::query()->where('order_number', $number)->sole();
            $receipts[] = str_replace([$number, $withdrawal->reference], '', (new WithdrawalReceivedMail($withdrawal))->render());
            $this->assertSame($number === 'C2C-2', $withdrawal->order_id !== null);
        }

        $this->assertCount(1, array_unique($receipts));
        Mail::assertQueuedCount(6);
    }

    public function test_double_submit_is_recorded_and_mailed_once(): void
    {
        $this->submit();
        $this->submit();
        $this->assertSame(1, Withdrawal::query()->count());
        Mail::assertQueuedCount(2);

        $this->submit(['scope' => 'part', 'items' => '3024']);
        $this->travel(11)->minutes();
        $this->submit();
        $this->assertSame(3, Withdrawal::query()->count());
    }

    public function test_form_validates_and_blocks_bots(): void
    {
        $this->post(route('withdrawal.store'), [])->assertSessionHasErrors(['name', 'email', 'order_number', 'scope']);
        $this->submit(['website' => 'spam'])->assertSessionHasErrors('website');
        $this->assertSame(0, Withdrawal::query()->count());
        Mail::assertNothingQueued();
    }

    public function test_form_is_prefilled_from_the_link_and_the_account_only(): void
    {
        $user = User::factory()->create(['name' => 'Sanne', 'email' => 'sanne@example.com']);
        Order::factory()->paid()->create(['number' => 'C2C-1', 'user_id' => $user->id, 'name' => 'Sanne de Vries', 'email' => 'order@example.com']);
        $url = route('withdrawal.create', ['bestelling' => 'c2c-1']);

        // A guest gets the number back, nothing from the order.
        $this->get($url)->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('withdrawal/create')
            ->where('prefill', ['name' => '', 'email' => '', 'order_number' => 'C2C-1'])
            ->where('orderNumbers', []));
        $this->get(route('withdrawal.create', ['bestelling' => ['x']]))->assertOk();

        $this->actingAs($user)->get($url)->assertInertia(fn (AssertableInertia $page) => $page
            ->where('prefill.email', 'order@example.com')
            ->where('orderNumbers', ['C2C-1']));
        $this->actingAs(User::factory()->create(['name' => 'Ander', 'email' => 'ander@example.com']))->get($url)->assertInertia(fn (AssertableInertia $page) => $page
            ->where('prefill.email', 'ander@example.com')
            ->where('orderNumbers', []));
    }

    public function test_period_is_judged_on_the_shipping_date(): void
    {
        $this->travelTo('2026-07-20 12:00:00');
        $order = Order::factory()->paid()->create();
        $withdrawal = Withdrawal::factory()->create(['order_id' => $order->id]);

        $this->assertSame(WithdrawalPeriod::NoOrder, WithdrawalPeriod::for(Withdrawal::factory()->create()));
        $this->assertSame(WithdrawalPeriod::NotShipped, WithdrawalPeriod::for($withdrawal));
        $order->forceFill(['shipped_at' => now()->subDays(14)])->save();
        $this->assertSame(WithdrawalPeriod::Within, WithdrawalPeriod::for($withdrawal->fresh()));
        $order->forceFill(['shipped_at' => now()->subDays(15)])->save();
        $this->assertSame(WithdrawalPeriod::Check, WithdrawalPeriod::for($withdrawal->fresh()));
    }

    public function test_administrator_sees_and_handles_withdrawals_but_cannot_create_or_delete_them(): void
    {
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);
        $withdrawal = Withdrawal::factory()->create();

        $this->assertSame('1', WithdrawalResource::getNavigationBadge());
        $this->assertFalse(WithdrawalResource::canCreate() || WithdrawalResource::canEdit($withdrawal) || WithdrawalResource::canDelete($withdrawal));

        Livewire::test(ManageWithdrawals::class)
            ->assertCanSeeTableRecords([$withdrawal])
            ->assertSee('Geen bestelling gevonden')
            ->mountAction(TestAction::make('view')->table($withdrawal))
            ->assertMountedActionModalSee($withdrawal->reference)
            ->unmountAction()
            ->callAction(TestAction::make('handle')->table($withdrawal))
            ->assertActionHidden(TestAction::make('handle')->table($withdrawal));

        $this->assertNotNull($withdrawal->fresh()->handled_at);
        $this->assertNull(WithdrawalResource::getNavigationBadge());
    }

    /** @param  array<string, mixed>  $overrides */
    private function submit(array $overrides = []): \Illuminate\Testing\TestResponse
    {
        return $this->from(route('withdrawal.create'))->post(route('withdrawal.store'), [...self::STATEMENT, ...$overrides]);
    }
}
