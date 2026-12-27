<?php

declare(strict_types=1);

namespace Tests\Feature\Mail;

use App\Mail\OrderPaidMail;
use App\Mail\OrderRefundedMail;
use App\Mail\OrderShippedMail;
use App\Mail\StockBackInStockMail;
use App\Models\Color;
use App\Models\Order;
use App\Models\Page;
use App\Models\Part;
use App\Models\Product;
use App\Models\User;
use Closure;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderMailTest extends TestCase
{
    use RefreshDatabase;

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
            'name' => 'Jan de Vries', 'shipping_line1' => 'Dorpsstraat 1a', 'shipping_postal_code' => '1234 AB', 'shipping_city' => 'Utrecht',
            'subtotal_cents' => 100000, 'shipping_cents' => 395, 'total_cents' => 100395,
            'shipping_method_name' => 'Brievenbuspakje', 'payment_method' => 'ideal',
            'billing_address' => ['name' => 'Boekhouding', 'company' => 'Vries BV', 'vat_number' => 'NL001', 'line1' => 'Kerkweg', 'house_number' => '2', 'house_addition' => 'b', 'postal_code' => '1000', 'city' => 'Brussel', 'country_code' => 'BE'],
            ...$attributes,
        ])->save();
        $order->items()->create([
            'product_id' => $this->product()->id, 'title' => 'Plate 1 x 1', 'color_name' => 'Rood', 'lego_number' => '3024',
            'unit_price_cents' => 50000, 'quantity' => 2,
        ]);

        return $order;
    }

    public function test_confirmation_contains_the_full_order_and_withdrawal_information(): void
    {
        config(['shop.contact.email' => 'info@shop.example', 'shop.company.coc_number' => '12345678', 'shop.return_days' => 14]);
        $order = $this->order(['customer_note' => "Bel aan\nbij de buren"]);
        $mail = new OrderPaidMail($order);

        $mail->assertHasSubject('Bevestiging van je bestelling '.$order->number);
        foreach (['Plate 1 x 1, Rood (LEGO nr. 3024)', '€ 500,00', '€ 1.000,00', '€ 3,95', '€ 1.003,95', '€ 174,24', 'Jan de Vries', 'Dorpsstraat 1a',
            'Nederland', 'Vries BV', 'Kerkweg 2b', 'België', 'iDEAL', 'Brievenbuspakje', 'bij de buren', 'info@shop.example', 'KvK-nummer: 12345678',
            'binnen 14 dagen', 'kosten van het terugsturen betaal je zelf', route('withdrawal.create')] as $text) {
            $mail->assertSeeInHtml($text, false);
            $mail->assertSeeInText($text);
        }
        $mail->assertDontSeeInHtml('/account/orders/', false);
        $this->assertDoesNotMatchRegularExpression('/test|gesimuleerd/i', strip_tags((string) preg_replace('/<style.*?<\/style>/s', '', $mail->render())));
    }

    public function test_confirmation_links_to_the_account_and_hides_missing_details(): void
    {
        config(['shop.company.coc_number' => null]);
        $order = $this->order(['user_id' => User::factory()->create()->id, 'customer_note' => null, 'billing_address' => null]);
        $mail = new OrderPaidMail($order);

        $mail->assertSeeInHtml(route('account.orders.show', $order), false);
        $mail->assertDontSeeInHtml('KvK-nummer');
        $mail->assertDontSeeInHtml('Je opmerking');
    }

    public function test_customer_input_cannot_inject_html_or_markdown(): void
    {
        $mail = new OrderPaidMail($this->order([
            'name' => '<b>Jan</b> [klik](https://evil.example)', 'customer_note' => "# Kop\n\n<script>alert(1)</script> | a | b |",
        ]));

        $mail->assertDontSeeInHtml('<script>', false);
        $mail->assertDontSeeInHtml('<b>Jan', false);
        $mail->assertDontSeeInHtml('href="https://evil.example"', false);
        $mail->assertDontSeeInHtml('Kop</h1>', false);
        $mail->assertSeeInText('[klik](https://evil.example)');
    }

    public function test_confirmation_attaches_published_terms_and_withdrawal_form(): void
    {
        $order = $this->order();
        $this->assertSame(['wettelijke-garantie.pdf'], array_column((new OrderPaidMail($order))->attachments(), 'as'));

        foreach (['algemene-voorwaarden' => 'Voorwaarden', 'modelformulier-herroeping' => 'Modelformulier'] as $slug => $title) {
            Page::query()->create(['title' => $title, 'slug' => $slug, 'is_published' => true, 'blocks' => [['type' => 'text', 'data' => ['text' => 'Inhoud '.$title]]]]);
        }
        $attachments = (new OrderPaidMail($order))->attachments();

        $this->assertSame(['wettelijke-garantie.pdf', 'algemene-voorwaarden.html', 'modelformulier-herroeping.html'], array_column($attachments, 'as'));
        $content = $attachments[1]->attachWith(fn (): string => '', fn (Closure $data): string => $data());
        $this->assertStringContainsString('<!DOCTYPE html>', $content);
        $this->assertStringContainsString('Inhoud Voorwaarden', $content);
    }

    public function test_shipped_mail_only_links_to_web_tracking_urls(): void
    {
        $order = $this->order(['tracking_code' => '3SABC123', 'tracking_url' => 'https://postnl.example/3SABC123']);
        $mail = new OrderShippedMail($order);
        $mail->assertHasSubject('Je bestelling '.$order->number.' is onderweg');
        $mail->assertSeeInHtml('3SABC123');
        $mail->assertSeeInHtml('href="https://postnl.example/3SABC123"', false);

        $order->forceFill(['tracking_url' => 'javascript:alert(1)'])->save();
        (new OrderShippedMail($order))->assertDontSeeInHtml('javascript:', false);
    }

    public function test_refunded_mail_states_the_amount(): void
    {
        $order = $this->order();
        $mail = new OrderRefundedMail($order, 1250);
        $mail->assertHasSubject('Terugbetaling voor bestelling '.$order->number);
        $mail->assertSeeInHtml('€ 12,50');
        $mail->assertSeeInText($order->number);
    }

    public function test_back_in_stock_mail_links_to_the_product(): void
    {
        $product = $this->product(['price' => 125, 'color_id' => Color::factory()->create(['name' => 'Felgeel'])->id]);
        $mail = new StockBackInStockMail($product);
        $mail->assertSeeInHtml('Felgeel');
        $mail->assertSeeInHtml('€ 1,25');
        $mail->assertSeeInHtml(route('product.show', $product), false);
    }
}
