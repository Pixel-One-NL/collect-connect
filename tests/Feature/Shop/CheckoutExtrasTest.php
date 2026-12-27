<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Models\Color;
use App\Models\NewsletterSubscriber;
use App\Models\Order;
use App\Models\Part;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class CheckoutExtrasTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Bus::fake();
    }

    public function test_terms_must_be_accepted(): void
    {
        $this->fillCart();

        $this->post(route('checkout.store'), [...$this->payload(), 'accept_terms' => false])->assertSessionHasErrors('accept_terms');
        $this->assertSame(0, Order::query()->count());
    }

    public function test_an_email_address_without_a_full_domain_is_refused(): void
    {
        $this->fillCart();

        $this->post(route('checkout.store'), [...$this->payload(), 'email' => 'jan@gmail'])
            ->assertSessionHasErrors(['email' => 'Vul een volledig e-mailadres in, bijvoorbeeld naam@voorbeeld.nl.']);
        $this->assertSame(0, Order::query()->count());
    }

    public function test_a_separate_billing_address_with_company_and_vat_is_stored(): void
    {
        $this->fillCart();

        $this->post(route('checkout.store'), [...$this->payload(), 'billing_same_as_shipping' => false, 'billing' => [
            'name' => 'Jan Bakker', 'company' => 'Bakker BV', 'vat_number' => 'nl 123456789b01', 'line1' => 'Factuurstraat',
            'house_number' => '3', 'postal_code' => '3511AB', 'city' => 'Utrecht', 'country_code' => 'nl',
        ]])->assertSessionHasNoErrors();

        $billing = Order::query()->sole()->billing_address;
        $this->assertSame('Bakker BV', $billing['company']);
        $this->assertSame('NL123456789B01', $billing['vat_number']);
        $this->assertSame('NL', $billing['country_code']);
        $this->assertSame('Factuurstraat', $billing['line1']);
    }

    public function test_billing_fields_are_required_only_when_the_address_differs(): void
    {
        $this->fillCart();

        $this->post(route('checkout.store'), [...$this->payload(), 'billing_same_as_shipping' => false, 'billing' => ['vat_number' => '12-34']])
            ->assertSessionHasErrors(['billing.name', 'billing.line1', 'billing.postal_code', 'billing.city', 'billing.country_code', 'billing.vat_number']);

        $this->post(route('checkout.store'), [...$this->payload(), 'billing_same_as_shipping' => true, 'billing' => ['vat_number' => 'nope']])
            ->assertSessionHasNoErrors();
        $this->assertSame('Shipping street', Order::query()->sole()->billing_address['line1']);
    }

    public function test_an_order_note_is_stored_and_limited(): void
    {
        $this->fillCart();

        $this->post(route('checkout.store'), [...$this->payload(), 'customer_note' => str_repeat('a', 301)])->assertSessionHasErrors('customer_note');
        $this->post(route('checkout.store'), [...$this->payload(), 'customer_note' => '  Graag zonder zakjes  '])->assertSessionHasNoErrors();

        $this->assertSame('Graag zonder zakjes', Order::query()->sole()->customer_note);
    }

    public function test_newsletter_opt_in_subscribes_the_customer(): void
    {
        $this->fillCart();

        $this->post(route('checkout.store'), [...$this->payload(), 'newsletter' => true])->assertSessionHasNoErrors();

        $this->assertTrue(NewsletterSubscriber::isSubscribed('customer@example.com'));
        $this->assertSame('checkout', NewsletterSubscriber::query()->sole()->source);
    }

    public function test_inline_login_returns_to_a_same_site_path_only(): void
    {
        $user = User::factory()->create(['password' => 'secret-password']);

        $this->post('/login', ['email' => $user->email, 'password' => 'secret-password', 'redirect' => '/checkout'])->assertRedirect('/checkout');
        $this->post(route('logout'));
        $this->post('/login', ['email' => $user->email, 'password' => 'secret-password', 'redirect' => '//evil.test'])->assertRedirect(route('account'));
    }

    public function test_a_guest_can_create_an_account_from_the_confirmation_page(): void
    {
        Notification::fake();
        $this->fillCart();
        $this->post(route('checkout.store'), $this->payload());
        $order = Order::query()->sole();
        $this->post(route('logout'));

        $this->get(route('checkout.confirmation', $order))->assertInertia(fn (AssertableInertia $page) => $page->where('canCreateAccount', true));

        $this->post(route('checkout.confirmation.account', $order))->assertRedirect()->assertInertiaFlash('toast.title', 'Account aangemaakt');

        $user = User::query()->where('email', 'customer@example.com')->sole();
        $this->assertSame($user->id, $order->fresh()->user_id);
        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_one_click_account_is_refused_when_the_email_already_has_an_account(): void
    {
        $this->fillCart();
        $this->post(route('checkout.store'), $this->payload());
        $order = Order::query()->sole();
        User::factory()->create(['email' => 'customer@example.com']);

        $this->post(route('checkout.confirmation.account', $order))->assertSessionHasErrors('email');
        $this->assertNull($order->fresh()->user_id);
    }

    public function test_one_click_account_needs_the_session_that_placed_the_order(): void
    {
        $order = Order::factory()->create(['user_id' => null]);

        $this->post(route('checkout.confirmation.account', $order))->assertForbidden();
    }

    private function fillCart(): void
    {
        $part = Part::factory()->create(['weight_grams' => 10]);
        $product = Product::factory()->for($part, 'productable')->create([
            'color_id' => Color::factory()->create(['bricklink_color_id' => '5'])->id,
            'stock' => 10, 'bricqer_stock' => 10, 'price' => 250, 'source_definitions' => [['definition_id' => 101, 'quantity' => 10]],
        ]);
        app(CartService::class)->addItem($product, 1);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(): array
    {
        $shipping = ShippingMethod::query()->firstOrCreate(['bricqer_id' => 99], ['name' => 'Tracked delivery', 'is_active' => true, 'price_cents' => 9999, 'country_regions' => ['NL' => 'NL'], 'rate_bands' => [['shipping_code' => 'NL', 'weight_min' => 0, 'weight_max' => 1000, 'price' => '4.25']]]);

        return ['name' => 'Customer', 'email' => 'customer@example.com', 'line1' => 'Shipping street', 'postal_code' => '1234AB', 'city' => 'Amsterdam', 'country_code' => 'NL', 'shipping_method_id' => $shipping->id, 'payment_method' => 'ideal', 'accept_terms' => true];
    }
}
