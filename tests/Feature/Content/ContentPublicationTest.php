<?php

declare(strict_types=1);

namespace Tests\Feature\Content;

use App\Domain\Content\PageDocument;
use App\Domain\Content\Placeholders;
use App\Models\Article;
use App\Models\Faq;
use App\Models\Page;
use App\Models\ShippingMethod;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class ContentPublicationTest extends TestCase
{
    use RefreshDatabase;

    public function test_future_and_draft_content_is_hidden_everywhere(): void
    {
        foreach ([Page::class, Article::class] as $model) {
            $record = $model::query()->create(['title' => 'Future', 'slug' => 'future', 'content' => 'Hidden', 'is_published' => true, 'published_at' => now()->addDay()]);
            $this->get($model === Page::class ? route('pages.show', $record) : route('blog.show', $record))->assertNotFound();
        }
        $this->get(route('blog.index'))->assertInertia(fn ($page) => $page->has('articles.data', 0));
        foreach (['pages', 'articles'] as $type) {
            $this->get(route('sitemap.child', ['type' => $type, 'page' => 1]))->assertOk()->assertDontSee('future');
        }
    }

    public function test_rich_content_is_sanitized_without_changing_stored_content(): void
    {
        $article = Article::query()->create(['title' => 'Article', 'slug' => 'article', 'content' => '<p>Hello</p><script>alert(1)</script>', 'is_published' => true]);
        $this->get(route('blog.show', $article))->assertInertia(fn ($page) => $page->where('article.data.content', fn ($value) => str_contains($value, 'Hello') && ! str_contains($value, '<script>')));
        $this->assertStringContainsString('<script>', $article->fresh()->content);
    }

    public function test_blog_exposes_cover_image_date_and_excerpt(): void
    {
        config(['cloudflare.delivery_url' => 'https://imagedelivery.net', 'cloudflare.account_hash' => 'hash']);
        $withImage = Article::factory()->create(['slug' => 'with-image', 'is_published' => true, 'published_at' => now()->subDay(), 'content' => '<p>Een <strong>lang</strong> verhaal</p>', 'cloudflare_image_id' => 'testing-article-1-abc']);
        Article::factory()->create(['slug' => 'without-image', 'is_published' => true, 'published_at' => now()->subDays(2), 'meta_description' => 'Korte samenvatting']);

        $this->get(route('blog.index'))->assertInertia(fn ($page) => $page
            ->has('articles.data', 2)
            ->has('articles.meta.links')
            ->where('articles.data.0.slug', 'with-image')
            ->where('articles.data.0.image', 'https://imagedelivery.net/hash/testing-article-1-abc/medium')
            ->where('articles.data.0.excerpt', 'Een lang verhaal')
            ->where('articles.data.0.published_at', $withImage->published_at->toIso8601String())
            ->where('articles.data.0.url', route('blog.show', $withImage))
            ->missing('articles.data.0.content')
            ->where('articles.data.1.image', null)
            ->where('articles.data.1.excerpt', 'Korte samenvatting'));

        $this->get(route('blog.show', $withImage))->assertInertia(fn ($page) => $page
            ->where('article.data.image', 'https://imagedelivery.net/hash/testing-article-1-abc/large')
            ->where('article.data.published_at', $withImage->published_at->toIso8601String())
            ->where('article.data.content', fn ($value) => str_contains($value, '<strong>lang</strong>')));
    }

    public function test_sitemap_index_and_children_are_public_and_validate_types(): void
    {
        Cache::flush();
        $this->get(route('sitemap'))->assertOk()->assertSee('sitemapindex')->assertSee('/sitemaps/products/1.xml');
        $this->get(route('sitemap.child', ['type' => 'invalid', 'page' => 1]))->assertNotFound();
        $this->get(route('sitemap.child', ['type' => 'static', 'page' => 2]))->assertNotFound();
    }

    public function test_placeholders_are_filled_from_the_shop_details_and_escaped(): void
    {
        config(['shop.contact.email' => 'info@example.test', 'shop.company.legal_name' => 'Jansen & <b>Zn</b>', 'shop.contact.return_address' => null, 'shop.company.coc_number' => null]);
        $page = Page::query()->create(['title' => 'Info', 'slug' => 'info', 'is_published' => true, 'blocks' => [
            ['type' => 'html', 'data' => ['html' => '<p>{{shop.legal_name}} via {{ shop.contact }}</p><p>{{shop.coc_number}}</p><p>{{shop.unknown}}</p><script>alert(1)</script>']],
            ['type' => 'text', 'data' => ['text' => '{{shop.legal_name}}: {{shop.return_address}}']],
        ]]);

        $this->get(route('pages.show', $page))->assertInertia(fn ($inertia) => $inertia
            ->where('page.blocks.0.data.html', '<p>Jansen &amp; &lt;b&gt;Zn&lt;/b&gt; via <a href="mailto:info&#64;example.test">info&#64;example.test</a></p>')
            // React escapes plain text itself.
            ->where('page.blocks.1.data.text', 'Jansen & <b>Zn</b>: het retouradres dat we je per e-mail sturen'));
        $this->assertStringContainsString('{{shop.legal_name}}', (string) json_encode($page->fresh()->blocks));
    }

    public function test_same_day_shipping_is_only_promised_when_configured(): void
    {
        $faq = Faq::factory()->featured()->create(['answer' => '<p>{{shop.same_day}}</p><p>Binnen 30 dagen.</p>']);

        config(['shop.same_day_cutoff' => null]);
        $this->assertSame('<p>Binnen 30 dagen.</p>', Placeholders::faq($faq)['answer']);

        config(['shop.same_day_cutoff' => '16:00']);
        $this->assertStringContainsString('vóór 16:00 uur', Placeholders::faq($faq)['answer']);
    }

    public function test_shipping_rates_come_from_the_active_methods(): void
    {
        $page = Page::query()->create(['title' => 'Verzending', 'slug' => 'verzending', 'is_published' => true, 'blocks' => [['type' => 'shipping_rates', 'data' => ['enabled' => true]]]]);
        $this->get(route('pages.show', $page))->assertInertia(fn ($inertia) => $inertia->where('page.blocks.0.type', 'text'));

        $band = ['shipping_code' => 'BE', 'weight_min' => 0, 'weight_max' => 23000, 'price' => '9.95'];
        ShippingMethod::query()->create(['name' => 'Pakket', 'code' => 'parcel', 'is_active' => true, 'track_trace' => true, 'country_regions' => ['BE' => 'BE', 'NL' => 'NL'], 'rate_bands' => [$band, [...$band, 'shipping_code' => 'NL', 'price' => '6.95']]]);
        ShippingMethod::query()->create(['name' => 'Oud', 'code' => 'old', 'is_active' => false, 'track_trace' => false, 'country_regions' => ['BE' => 'BE'], 'rate_bands' => [$band]]);

        $this->get(route('pages.show', $page))->assertInertia(fn ($inertia) => $inertia
            ->where('page.blocks.0.type', 'table')
            ->has('page.blocks.0.data.rows', 2)
            ->where('page.blocks.0.data.rows.0.cells', fn ($cells): bool => str_replace("\u{a0}", ' ', implode('|', collect($cells)->all())) === 'Nederland|Pakket (met track & trace)|tot en met 23 kg|€ 6,95')
            ->where('page.blocks.0.data.rows.1.cells.0', 'België'));
    }

    public function test_page_document_is_a_standalone_escaped_html_file(): void
    {
        config(['shop.contact.email' => 'info@example.test']);
        Page::query()->create(['title' => 'Voorwaarden & <i>meer</i>', 'slug' => 'terms', 'is_published' => true, 'blocks' => [
            ['type' => 'heading', 'data' => ['text' => 'Kop <1>']],
            ['type' => 'text', 'data' => ['text' => "Regel een\n<script>alert(1)</script>"]],
            ['type' => 'html', 'data' => ['html' => '<p>Mail {{shop.email}} of <a href="/herroepen">herroep</a></p><script>alert(2)</script>']],
            ['type' => 'table', 'data' => ['caption' => 'Bij <b>', 'headers' => ['Land'], 'rows' => [['cells' => ['<b>NL</b>']]]]],
            ['type' => 'steps', 'data' => ['title' => 'Stappen', 'items' => [['title' => 'Eerst', 'text' => 'Dit <u>']]]],
            ['type' => 'callout', 'data' => ['title' => 'Let op', 'text' => 'Tekst <u>']],
        ]]);

        $html = (string) PageDocument::html('terms');

        $this->assertStringStartsWith('<!DOCTYPE html>', $html);
        foreach (['Voorwaarden &amp; &lt;i&gt;meer&lt;/i&gt;', '<h2>Kop &lt;1&gt;</h2>', 'Regel een<br>', 'info&#64;example.test', 'href="'.url('/herroepen').'"', '<td>&lt;b&gt;NL&lt;/b&gt;</td>', '<strong>Eerst</strong>', 'Tekst &lt;u&gt;'] as $expected) {
            $this->assertStringContainsString($expected, $html);
        }
        $this->assertStringNotContainsString('<script', $html);
        $this->assertStringNotContainsString('{{', $html);
    }

    public function test_page_document_is_null_for_missing_and_unpublished_pages(): void
    {
        Page::query()->create(['title' => 'Concept', 'slug' => 'draft', 'blocks' => [], 'is_published' => false]);
        Page::query()->create(['title' => 'Later', 'slug' => 'future', 'blocks' => [], 'is_published' => true, 'published_at' => now()->addDay()]);

        foreach (['draft', 'future', 'missing'] as $slug) {
            $this->assertNull(PageDocument::html($slug));
        }
    }
}
