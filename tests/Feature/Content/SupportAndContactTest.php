<?php

declare(strict_types=1);

namespace Tests\Feature\Content;

use App\Mail\ContactMessageMail;
use App\Models\Color;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\Minifig;
use App\Models\Order;
use App\Models\Part;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SupportAndContactTest extends TestCase
{
    use RefreshDatabase;

    public function test_colours_page_lists_colours_with_parts_in_stock(): void
    {
        $red = Color::factory()->create(['name' => 'Red']);
        Product::factory()->for(Part::factory(), 'productable')->create(['color_id' => $red->id, 'stock' => 5]);
        Product::factory()->for(Part::factory(), 'productable')->create(['color_id' => $red->id, 'stock' => 5]);
        Product::factory()->for(Part::factory(), 'productable')->create(['color_id' => Color::factory()->create(['name' => 'Empty'])->id, 'stock' => 0]);

        $this->get(route('colors.index'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('colors/index')
            ->has('colors', 1)
            ->where('colors.0.name', 'Red')
            ->where('colors.0.count', 2));
    }

    public function test_new_arrivals_only_lists_recent_products_newest_first(): void
    {
        $older = Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 5, 'created_at' => now()->subDays(10)]);
        $newest = Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 5, 'created_at' => now()->subDay()]);
        Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 5, 'created_at' => now()->subDays(45)]);

        $this->get(route('catalog.new'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('shop/catalog')
            ->where('type', 'new')
            ->where('title', 'Nieuw binnen')
            ->where('total', 2)
            ->where('sorts.0.value', 'newest')
            ->where('products.data.0.id', $newest->id)
            ->where('products.data.1.id', $older->id));
    }

    public function test_new_arrivals_sort_parts_and_minifigs_together_by_name(): void
    {
        $bravo = Product::factory()->for(Minifig::factory()->state(['name' => 'Bravo']), 'productable')->create(['stock' => 5]);
        $alpha = Product::factory()->for(Part::factory()->state(['name' => 'Alpha']), 'productable')->create(['stock' => 5]);
        $charlie = Product::factory()->for(Part::factory()->state(['name' => 'Charlie']), 'productable')->create(['stock' => 5]);

        $this->get(route('catalog.new', ['sort' => 'name']))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('products.data.0.id', $alpha->id)
            ->where('products.data.1.id', $bravo->id)
            ->where('products.data.2.id', $charlie->id));
    }

    public function test_search_treats_like_wildcards_literally(): void
    {
        Product::factory()->for(Part::factory()->state(['bricklink_id' => '3001']), 'productable')->create(['stock' => 5]);
        $literal = Product::factory()->for(Part::factory()->state(['bricklink_id' => '30_1']), 'productable')->create(['stock' => 5]);

        $this->get(route('catalog.search', ['q' => '30_1', 'mode' => 'nummer']))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('total', 1)
            ->where('products.data.0.id', $literal->id));
        $this->get(route('catalog.search', ['q' => '%', 'mode' => 'naam']))->assertInertia(fn (AssertableInertia $page) => $page->where('total', 0));
    }

    public function test_support_page_groups_published_faqs_by_category(): void
    {
        $orders = FaqCategory::factory()->create(['name' => 'Bestellen', 'sort_order' => 1]);
        $shipping = FaqCategory::factory()->create(['name' => 'Verzenden', 'sort_order' => 2]);
        FaqCategory::factory()->create(['name' => 'Leeg']);
        Faq::factory()->for($orders, 'category')->create(['question' => 'Hoe bestel ik?']);
        Faq::factory()->for($shipping, 'category')->create();
        Faq::factory()->for($shipping, 'category')->unpublished()->create();

        $this->get(route('support.index'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('support/index')
            ->has('categories', 2)
            ->where('categories.0.name', 'Bestellen')
            ->where('categories.0.faqs.0.question', 'Hoe bestel ik?')
            ->has('categories.1.faqs', 1));
    }

    public function test_order_tracking_reveals_status_for_matching_number_and_postcode(): void
    {
        $order = Order::factory()->paid()->create(['number' => 'C2C-20261129-ABC123', 'shipping_postal_code' => '1234 AB', 'fulfilment_status' => 'shipped', 'tracking_url' => 'https://track.example/1']);

        $this->from(route('support.index'))
            ->post(route('support.track'), ['number' => ' c2c-20261129-abc123 ', 'postal_code' => '1234ab'])
            ->assertRedirect(route('support.index'))
            ->assertInertiaFlash('tracking.number', $order->number)
            ->assertInertiaFlash('tracking.fulfilment_status', 'shipped')
            ->assertInertiaFlash('tracking.tracking_url', 'https://track.example/1');
    }

    public function test_order_tracking_rejects_wrong_postcode_without_revealing_the_order(): void
    {
        Order::factory()->paid()->create(['number' => 'C2C-1', 'shipping_postal_code' => '1234 AB']);

        $this->post(route('support.track'), ['number' => 'C2C-1', 'postal_code' => '9999 ZZ'])->assertSessionHasErrors('number');
        $this->post(route('support.track'), [])->assertSessionHasErrors(['number', 'postal_code']);
    }

    public function test_contact_page_presets_a_known_subject(): void
    {
        $this->get(route('contact', ['onderwerp' => 'onderdeel']))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('contact/index')
            ->where('subject', 'onderdeel')
            ->has('subjects', 5));

        $this->get(route('contact', ['onderwerp' => 'onzin']))->assertInertia(fn (AssertableInertia $page) => $page->where('subject', null));
    }

    public function test_contact_form_mails_customer_service_with_reply_to(): void
    {
        Mail::fake();
        config(['shop.contact.email' => 'service@example.test']);

        $this->post(route('contact.store'), [
            'name' => 'Sanne',
            'email' => 'sanne@example.com',
            'subject' => 'bestelling',
            'order_number' => 'C2C-1',
            'message' => 'Mijn pakket is nog niet binnen.',
            'privacy' => true,
        ])->assertRedirect()->assertInertiaFlash('toast.title', 'Bericht verstuurd');

        Mail::assertSent(ContactMessageMail::class, fn (ContactMessageMail $mail): bool => $mail->hasTo('service@example.test')
            && str_contains($mail->render(), 'Mijn pakket is nog niet binnen.')
            && $mail->hasReplyTo('sanne@example.com')
            && $mail->data['order_number'] === 'C2C-1');
    }

    public function test_contact_message_keeps_line_breaks_and_is_not_parsed_as_markdown(): void
    {
        $html = (new ContactMessageMail(['name' => 'Sanne', 'email' => 's@example.com', 'subject' => 'anders', 'order_number' => null, 'message' => "Regel een\n\n# Geen kop\n[klik](https://evil.test) <b>x</b>"], 'Iets anders'))->render();

        $this->assertStringContainsString('Regel een</p>', $html);
        $this->assertStringContainsString('# Geen kop<br>', $html);
        $this->assertStringNotContainsString('href="https://evil.test"', $html);
        $this->assertStringContainsString('&lt;b&gt;x&lt;/b&gt;', $html);
    }

    public function test_contact_name_and_order_number_are_not_parsed_as_markdown(): void
    {
        $evil = "x\n\n# Kop\n\n[klik](https://evil.test)";
        $mail = new ContactMessageMail(['name' => $evil, 'email' => 's@example.com', 'subject' => 'anders', 'order_number' => $evil, 'message' => "Alinea een\n\nAlinea twee"], 'Iets anders');

        $html = $mail->render();
        $this->assertStringNotContainsString('href="https://evil.test"', $html);
        $this->assertDoesNotMatchRegularExpression('/<h1[^>]*>\s*Kop/', $html);
        $this->assertMatchesRegularExpression('/Alinea een<\/p>\s*<p[^>]*>Alinea twee/', $html);
        $mail->assertSeeInText('Alinea twee');
        $mail->assertDontSeeInText('<div');
    }

    public function test_contact_form_validates_and_blocks_bots(): void
    {
        Mail::fake();

        $this->post(route('contact.store'), ['subject' => 'nope', 'message' => 'kort'])->assertSessionHasErrors(['name', 'email', 'subject', 'message', 'privacy']);
        $this->post(route('contact.store'), ['name' => 'Bot', 'email' => 'bot@example.com', 'subject' => 'anders', 'message' => 'Koop nu goedkope dingen!', 'privacy' => true, 'website' => 'spam'])
            ->assertSessionHasErrors('website');

        Mail::assertNothingSent();
    }

    public function test_navigation_includes_colours_and_new_arrivals(): void
    {
        $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
            ->where('navigation', fn ($items): bool => collect($items)->pluck('label')->intersect(['Kleuren', 'Nieuw binnen'])->count() === 2));
    }
}
