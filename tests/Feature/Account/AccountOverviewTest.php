<?php

declare(strict_types=1);

namespace Tests\Feature\Account;

use App\Domain\Bricqer\Jobs\DispatchStockNotificationsJob;
use App\Mail\StockBackInStockMail;
use App\Models\Address;
use App\Models\NewsletterSubscriber;
use App\Models\Order;
use App\Models\Part;
use App\Models\Product;
use App\Models\StockNotification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AccountOverviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_overview_shows_open_order_recent_orders_default_address_and_counts(): void
    {
        $user = User::factory()->create(['name' => 'Sanne de Vries']);
        Order::factory()->paid()->create(['user_id' => $user->id, 'fulfilment_status' => 'delivered', 'created_at' => now()->subDays(3)]);
        $open = Order::factory()->paid()->create(['user_id' => $user->id, 'fulfilment_status' => 'awaiting_shipment', 'created_at' => now()->subDay()]);
        Order::factory()->create(['user_id' => $user->id]);
        Order::factory()->paid()->create();
        $address = Address::factory()->for($user)->create(['is_default' => true]);
        Address::factory()->for($user)->create();

        $this->actingAs($user)->get(route('account'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('account/index')
            ->where('openOrder.data.id', $open->id)
            ->has('recentOrders.data', 3)
            ->where('defaultAddress.id', $address->id)
            ->where('accountCounts.orders', 3)
            ->where('accountCounts.addresses', 2));
    }

    public function test_overview_has_no_open_order_when_everything_is_delivered(): void
    {
        $user = User::factory()->create();
        Order::factory()->paid()->create(['user_id' => $user->id, 'fulfilment_status' => 'delivered']);

        $this->actingAs($user)->get(route('account'))->assertInertia(fn (AssertableInertia $page) => $page->where('openOrder', null)->where('defaultAddress', null));
    }

    public function test_account_counts_are_only_shared_on_account_pages(): void
    {
        $this->actingAs(User::factory()->create())->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page->where('accountCounts', null));
    }

    public function test_customer_can_make_an_address_the_default(): void
    {
        $user = User::factory()->create();
        $current = Address::factory()->for($user)->create(['is_default' => true]);
        $other = Address::factory()->for($user)->create();

        $this->actingAs($user)->patch(route('account.addresses.default', $other))->assertRedirect();

        $this->assertTrue($other->fresh()->is_default);
        $this->assertFalse($current->fresh()->is_default);
    }

    public function test_customer_cannot_change_someone_elses_default_address(): void
    {
        $address = Address::factory()->create();

        $this->actingAs(User::factory()->create())->patch(route('account.addresses.default', $address))->assertForbidden();
        $this->assertFalse($address->fresh()->is_default);
    }

    public function test_deleted_address_can_be_restored_by_saving_it_again(): void
    {
        $user = User::factory()->create();
        $address = Address::factory()->for($user)->create(['is_default' => true]);
        $data = $address->only(['name', 'email', 'line1', 'house_number', 'postal_code', 'city', 'country_code']);

        $this->actingAs($user)->delete(route('account.addresses.destroy', $address))->assertRedirect();
        $this->assertSame(0, $user->addresses()->count());

        $this->post(route('account.addresses.store'), $data)->assertRedirect();
        $this->assertTrue($user->addresses()->sole()->is_default);
    }

    public function test_profile_page_exposes_mail_preferences(): void
    {
        $user = User::factory()->create();
        NewsletterSubscriber::subscribe($user->email, 'checkout');
        StockNotification::query()->create(['product_id' => Product::factory()->for(Part::factory(), 'productable')->create()->id, 'email' => $user->email]);

        $this->actingAs($user)->get(route('account.profile.edit'))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('preferences.newsletter', true)
            ->where('preferences.restock_mail', true)
            ->where('pendingStockNotifications', 1));
    }

    public function test_preferences_toggle_newsletter_and_restock_mail(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->patch(route('account.preferences.update'), ['newsletter' => true])->assertRedirect()->assertInertiaFlash('toast.title', 'Opgeslagen');
        $this->assertTrue(NewsletterSubscriber::isSubscribed($user->email));
        $this->assertSame($user->id, NewsletterSubscriber::query()->sole()->user_id);

        $this->patch(route('account.preferences.update'), ['newsletter' => false, 'restock_mail' => false])->assertRedirect();
        $this->assertFalse(NewsletterSubscriber::isSubscribed($user->email));
        $this->assertFalse($user->fresh()->restock_mail_opt_in);

        $this->patch(route('account.preferences.update'), ['newsletter' => 'maybe'])->assertSessionHasErrors('newsletter');
    }

    public function test_changing_email_carries_newsletter_and_stock_notifications_over(): void
    {
        $user = User::factory()->create(['email' => 'old@example.com']);
        NewsletterSubscriber::subscribe('old@example.com', 'checkout', $user->id);
        $product = Product::factory()->for(Part::factory(), 'productable')->create();
        $other = Product::factory()->for(Part::factory(), 'productable')->create();
        StockNotification::query()->create(['product_id' => $product->id, 'email' => 'old@example.com']);
        StockNotification::query()->create(['product_id' => $other->id, 'email' => 'old@example.com']);
        StockNotification::query()->create(['product_id' => $other->id, 'email' => 'new@example.com']);

        $this->actingAs($user)->patch(route('account.profile.update'), ['name' => $user->name, 'email' => 'new@example.com'])->assertRedirect();

        $this->assertTrue(NewsletterSubscriber::isSubscribed('new@example.com'));
        $this->assertFalse(NewsletterSubscriber::query()->where('email', 'old@example.com')->exists());
        $this->assertSame(0, StockNotification::query()->where('email', 'old@example.com')->count());
        $this->assertSame(2, StockNotification::query()->where('email', 'new@example.com')->count());
    }

    public function test_preferences_require_login(): void
    {
        $this->patch(route('account.preferences.update'), ['newsletter' => true])->assertRedirect(route('login'));
    }

    public function test_restock_mails_skip_customers_who_opted_out(): void
    {
        Mail::fake();
        $optedOut = User::factory()->create();
        $optedOut->forceFill(['restock_mail_opt_in' => false])->save();
        $product = Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 5]);
        StockNotification::query()->create(['product_id' => $product->id, 'email' => $optedOut->email]);
        StockNotification::query()->create(['product_id' => $product->id, 'email' => 'guest@example.com']);

        (new DispatchStockNotificationsJob([$product->id]))->handle();

        Mail::assertSent(StockBackInStockMail::class, 1);
        Mail::assertSent(StockBackInStockMail::class, fn (StockBackInStockMail $mail): bool => $mail->hasTo('guest@example.com'));
    }
}
