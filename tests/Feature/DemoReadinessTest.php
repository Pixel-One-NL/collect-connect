<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Color;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\Inventory;
use App\Models\Page;
use App\Models\Part;
use App\Models\Set;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DemoReadinessTest extends TestCase
{
    use RefreshDatabase;

    private const DEMO_BLOCKS = [['type' => 'text', 'data' => ['text' => 'Demo-inhoud — deze winkel gebruikt testbetalingen.']]];

    public function test_content_is_installed_idempotently_and_preserves_editorial_changes(): void
    {
        $this->artisan('content:install')->assertSuccessful();
        Page::query()->where('slug', 'verzending')->sole()->update(['title' => 'Eigen titel', 'blocks' => [['type' => 'text', 'data' => ['text' => 'Eigen tekst']]]]);
        Faq::query()->where('question', 'Hoe kan ik betalen?')->update(['answer' => '<p>Eigen antwoord</p>']);
        $faqs = Faq::query()->count();

        $this->artisan('content:install')->assertSuccessful();

        $this->assertSame(7, Page::query()->count());
        $this->assertSame($faqs, Faq::query()->count());
        $this->assertSame('Eigen titel', Page::query()->where('slug', 'verzending')->value('title'));
        $this->assertSame('<p>Eigen antwoord</p>', Faq::query()->where('question', 'Hoe kan ik betalen?')->value('answer'));
        foreach (Page::all() as $page) {
            $this->get(route('pages.show', $page))->assertOk()->assertDontSee('{{')->assertDontSee('Demo');
        }
        $this->get(route('support.index'))->assertDontSee('{{')->assertDontSee('cut-off');
    }

    public function test_install_replaces_demo_content_only(): void
    {
        foreach (['retourneren', 'contact'] as $slug) {
            Page::query()->create(['title' => 'Demo', 'slug' => $slug, 'blocks' => self::DEMO_BLOCKS, 'is_published' => true]);
        }
        Page::query()->create(['title' => 'Onze winkel', 'slug' => 'over-ons', 'blocks' => [], 'is_published' => true]);
        Article::factory()->create(['slug' => 'welkom-bij-collect2connect', 'content' => '<p>Demo-artikel</p>']);
        Article::factory()->create(['slug' => 'vind-het-ontbrekende-onderdeel', 'content' => '<p>Herschreven door de redactie.</p>']);
        $category = FaqCategory::factory()->create(['slug' => 'verzenden']);
        Faq::factory()->for($category, 'category')->create(['question' => 'Hoe snel wordt mijn bestelling verzonden?', 'answer' => '<p>Bestellingen die op werkdagen voor de cut-off binnenkomen, versturen we dezelfde dag.</p>']);

        $this->artisan('content:install')->assertSuccessful();

        $this->assertSame('Retourneren & herroepen', Page::query()->where('slug', 'retourneren')->value('title'));
        $this->assertSame('Onze winkel', Page::query()->where('slug', 'over-ons')->value('title'));
        $this->assertDatabaseMissing('pages', ['slug' => 'contact']);
        $this->assertSame(['vind-het-ontbrekende-onderdeel'], Article::query()->pluck('slug')->all());
        $this->assertStringNotContainsString('cut-off', (string) Faq::query()->where('question', 'Hoe snel wordt mijn bestelling verzonden?')->value('answer'));
    }

    public function test_production_holds_legal_pages_until_the_shop_details_are_complete(): void
    {
        config(['shop.company.legal_name' => null, 'shop.contact.email' => 'info@example.test']);
        $this->app->detectEnvironment(fn (): string => 'production');

        $this->artisan('content:install')->expectsOutputToContain('SHOP_LEGAL_NAME')->assertSuccessful();
        $this->assertEqualsCanonicalizing(['verzending', 'over-ons'], Page::query()->published()->pluck('slug')->all());

        $this->artisan('content:install')->assertSuccessful();
        $this->assertSame(2, Page::query()->published()->count());

        config($this->completeDetails());
        $this->artisan('content:install')->doesntExpectOutputToContain('Missing')->assertSuccessful();
        $this->assertSame(7, Page::query()->published()->count());

        // Unpublished by an editor afterwards: stays that way.
        Page::query()->where('slug', 'cookies')->update(['is_published' => false]);
        $this->artisan('content:install')->assertSuccessful();
        $this->assertSame(6, Page::query()->published()->count());
    }

    public function test_only_factory_drafts_are_pruned_and_only_when_asked(): void
    {
        $lorem = ['title' => 'Voluptatem suscipit ipsa officia.', 'content' => 'Explicabo doloremque libero et assumenda. Sunt natus rerum.', 'is_published' => false];
        Article::factory()->create([...$lorem, 'slug' => 'factory']);
        Article::factory()->create([...$lorem, 'slug' => 'published', 'is_published' => true]);
        Article::factory()->create([...$lorem, 'slug' => 'described', 'meta_description' => 'Samenvatting']);
        Article::factory()->create([...$lorem, 'slug' => 'draft', 'title' => 'Nieuwe onderdelen in september']);

        $this->artisan('content:install')->assertSuccessful();
        $this->assertSame(4, Article::query()->count());

        $this->artisan('content:install', ['--prune-drafts' => true])->expectsOutputToContain($lorem['title'])->assertSuccessful();
        $this->assertEqualsCanonicalizing(['published', 'described', 'draft'], Article::query()->pluck('slug')->all());
    }

    /** @return array<string, string> */
    private function completeDetails(): array
    {
        return [
            'shop.company.legal_name' => 'Voorbeeld B.V.', 'shop.company.coc_number' => '12345678', 'shop.company.vat_number' => 'NL000000000B00',
            'shop.contact.email' => 'info@example.test', 'shop.contact.phone' => '010 000 00 00', 'shop.contact.address' => 'Straat 1, 1000 AA Plaats',
        ];
    }

    public function test_article_resource_serializes_a_single_article(): void
    {
        $article = Article::factory()->create(['title' => 'Demo article']);
        $this->assertSame('Demo article', $article->toResource()->resolve()['title']);
    }

    public function test_search_exposes_all_color_choices(): void
    {
        Color::factory()->count(81)->sequence(fn ($sequence) => ['bricklink_color_id' => (string) ($sequence->index + 1)])->create();
        $this->get(route('catalog.search'))->assertOk()->assertInertia(fn ($page) => $page->has('filters.colors', 81));
    }

    public function test_missing_public_page_has_branded_recovery_and_api_remains_json(): void
    {
        $this->get('/missing-demo-page')->assertNotFound()->assertInertia(fn ($page) => $page->component('error')->where('status', 404));
        $this->getJson('/api/missing-demo-page')->assertNotFound()->assertJsonStructure(['message']);
    }

    public function test_set_parts_are_paginated_separately_from_minifigures(): void
    {
        $set = Set::factory()->create();
        $inventory = Inventory::factory()->create(['set_id' => $set->id]);
        $color = Color::factory()->create();
        foreach (Part::factory()->count(49)->create() as $part) {
            DB::table('inventory_parts')->insert(['inventory_id' => $inventory->id, 'part_id' => $part->id, 'color_id' => $color->id, 'quantity' => 1, 'is_spare' => false]);
        }
        $this->get(route('sets.show', $set))->assertOk()->assertInertia(fn ($page) => $page->has('parts.data', 48)->where('parts.total', 49)->has('minifigs.data', 0));
        $this->get(route('sets.show', [$set, 'parts_page' => 2]))->assertOk()->assertInertia(fn ($page) => $page->has('parts.data', 1)->where('parts.current_page', 2));
    }
}
