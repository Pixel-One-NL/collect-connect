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
use Illuminate\Mail\Mailable;
use Illuminate\Mail\PendingMail;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;
use Livewire\Livewire;
use Mockery;
use RuntimeException;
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

    public function test_name_and_order_number_must_be_one_line_without_links(): void
    {
        $this->withoutMiddleware(ThrottleRequests::class);
        foreach (["Sanne\n\n# Kop", "Sanne\rx", "Sanne\u{2028}x", 'Kijk op https://evil.test', 'www.evil.test'] as $value) {
            $this->submit(['name' => $value])->assertSessionHasErrors('name');
            $this->submit(['order_number' => $value])->assertSessionHasErrors('order_number');
        }
        $this->submit(['email' => 'sanne@localhost'])->assertSessionHasErrors('email');
        Mail::assertNothingQueued();

        $this->submit(['name' => "Zoë d'Hondt-O'Neil"])->assertSessionHasNoErrors();
    }

    public function test_mails_show_every_customer_field_as_plain_text(): void
    {
        $evil = "x\n\n# Kop\n\n[klik](https://evil.test) <https://evil.test> <a href=\"https://evil.test\">a</a> **vet** `code`";
        $withdrawal = Withdrawal::factory()->create(['name' => $evil, 'order_number' => $evil, 'items' => $evil]);

        foreach ([new WithdrawalReceivedMail($withdrawal), new WithdrawalNotificationMail($withdrawal)] as $mail) {
            $html = $mail->render();
            $this->assertDoesNotMatchRegularExpression('/<a\s[^>]*evil/', $html);
            $this->assertDoesNotMatchRegularExpression('/<h1[^>]*>\s*Kop|<strong[^>]*>vet|<code/', $html);
            $this->assertSame(3, substr_count($html, '[klik](https://evil.test)'));

            $mail->assertSeeInText('[klik](https://evil.test)');
            $mail->assertDontSeeInText('&#');
            $mail->assertDontSeeInText('<div');
            $this->assertStringNotContainsString('evil', (string) $mail->envelope()->subject);
        }
    }

    public function test_receipts_are_limited_per_recipient_but_statements_and_shop_mails_are_not(): void
    {
        $responses = [];
        foreach (range(1, 4) as $number) {
            $response = $this->submit(['order_number' => "C2C-{$number}"])->assertSessionHasNoErrors();
            $responses[] = [$response->status(), $response->headers->get('Location')];
        }

        $this->assertCount(1, array_unique($responses, SORT_REGULAR));
        $this->assertSame(4, Withdrawal::query()->count());
        Mail::assertQueued(WithdrawalReceivedMail::class, 3);
        Mail::assertQueued(WithdrawalNotificationMail::class, 4);
        Mail::assertQueued(WithdrawalNotificationMail::class, fn (WithdrawalNotificationMail $mail): bool => $mail->withdrawal->order_number === 'C2C-4'
            && ! $mail->receiptSent && str_contains($mail->render(), 'geen ontvangstbevestiging verstuurd'));
        Mail::assertQueued(WithdrawalNotificationMail::class, fn (WithdrawalNotificationMail $mail): bool => $mail->withdrawal->order_number === 'C2C-3' && $mail->receiptSent);

        $this->submit(['email' => 'ander@example.com']);
        Mail::assertQueued(WithdrawalReceivedMail::class, 4);

        $this->travel(61)->minutes();
        $this->submit(['order_number' => 'C2C-5']);
        Mail::assertQueued(WithdrawalReceivedMail::class, 5);
    }

    public function test_retry_queues_only_the_mails_a_failing_queue_missed(): void
    {
        $queued = [];
        $failOn = WithdrawalReceivedMail::class;
        $pending = Mockery::mock(PendingMail::class);
        $pending->shouldReceive('queue')->andReturnUsing(function (Mailable $mail) use (&$queued, &$failOn): void {
            if ($mail::class === $failOn) {
                throw new RuntimeException('Queue down');
            }
            $queued[] = $mail::class;
        });
        Mail::shouldReceive('to')->andReturn($pending);

        $this->submit()->assertServerError();
        $this->assertSame([], $queued);

        $failOn = WithdrawalNotificationMail::class;
        $this->submit()->assertServerError();
        $this->assertSame([WithdrawalReceivedMail::class], $queued);

        $failOn = null;
        $this->submit()->assertRedirect(route('withdrawal.create'));
        $this->submit()->assertRedirect(route('withdrawal.create'));
        $this->assertSame([WithdrawalReceivedMail::class, WithdrawalNotificationMail::class], $queued);
        $this->assertSame(1, Withdrawal::query()->count());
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
