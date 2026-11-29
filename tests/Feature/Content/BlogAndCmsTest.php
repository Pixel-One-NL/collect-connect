<?php

declare(strict_types=1);

namespace Tests\Feature\Content;

use App\Filament\Resources\ArticleCategories\Pages\CreateArticleCategory;
use App\Filament\Resources\Articles\Pages\CreateArticle;
use App\Filament\Resources\Pages\Pages\CreatePage;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\Page;
use App\Models\Part;
use App\Models\Product;
use App\Models\User;
use App\Support\HeadingAnchors;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Livewire\Livewire;
use Tests\TestCase;

class BlogAndCmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_blog_lists_categories_with_published_counts_and_filters_on_one(): void
    {
        $tips = ArticleCategory::factory()->create(['name' => 'Bouwtips', 'slug' => 'bouwtips']);
        $news = ArticleCategory::factory()->create(['name' => 'Nieuws', 'slug' => 'nieuws']);
        ArticleCategory::factory()->create(['name' => 'Leeg', 'slug' => 'leeg']);
        $tip = $this->article(['article_category_id' => $tips->id, 'title' => 'Tip']);
        $this->article(['article_category_id' => $news->id]);
        $this->article(['article_category_id' => $tips->id, 'is_published' => false]);

        $this->get(route('blog.index'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('blog/index')
            ->has('articles.data', 2)
            ->has('categories', 2)
            ->where('categories.0.slug', 'bouwtips')
            ->where('categories.0.count', 1)
            ->where('activeCategory', null));

        $this->get(route('blog.index', ['categorie' => 'bouwtips']))->assertInertia(fn (AssertableInertia $page) => $page
            ->has('articles.data', 1)
            ->where('articles.data.0.id', $tip->id)
            ->where('articles.data.0.category.name', 'Bouwtips')
            ->where('activeCategory', 'bouwtips'));
    }

    public function test_article_has_reading_time_anchored_headings_author_and_toc(): void
    {
        $article = $this->article([
            'content' => '<h2>Zo begin je</h2><p>'.str_repeat('woord ', 450).'</p><h3>Zo begin je</h3><script>alert(1)</script>',
            'author_name' => 'Sanne',
            'author_role' => 'Bouwer',
        ]);

        $this->get(route('blog.show', $article))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('blog/article')
            ->where('article.data.reading_time', 3)
            ->where('article.data.author.name', 'Sanne')
            ->where('article.data.toc.0.id', 'zo-begin-je')
            ->where('article.data.toc.1.id', 'zo-begin-je-2')
            ->where('article.data.toc.1.level', 3)
            ->where('article.data.content', fn (string $html): bool => str_contains($html, '<h2 id="zo-begin-je">') && ! str_contains($html, '<script')));
    }

    public function test_related_articles_prefer_the_same_category_and_products_must_be_purchasable(): void
    {
        $category = ArticleCategory::factory()->create();
        $article = $this->article(['article_category_id' => $category->id]);
        $sibling = $this->article(['article_category_id' => $category->id, 'published_at' => now()->subYear()]);
        $this->article(['published_at' => now()->subDay()]);
        $this->article(['published_at' => now()->subDays(2)]);
        $this->article(['published_at' => now()->subDays(3)]);
        $first = Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 4]);
        $inStock = Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 4]);
        $soldOut = Product::factory()->for(Part::factory(), 'productable')->create(['stock' => 0]);
        $article->update(['product_ids' => [$inStock->id, $soldOut->id, $first->id]]);

        $this->get(route('blog.show', $article))->assertInertia(fn (AssertableInertia $page) => $page
            ->has('related.data', 3)
            ->where('related.data.0.id', $sibling->id)
            ->has('products.data', 2)
            ->where('products.data.0.id', $inStock->id)
            ->where('products.data.1.id', $first->id));
    }

    public function test_heading_anchors_are_unique_across_calls_on_one_page(): void
    {
        $used = [];
        $first = HeadingAnchors::apply('<h2 class="x" id="old">Verzending</h2>', $used);
        $second = HeadingAnchors::apply('<h2>Verzending</h2><h4>Niet</h4>', $used);

        $this->assertSame('<h2 id="verzending" class="x">Verzending</h2>', $first['html']);
        $this->assertSame('verzending-2', $second['toc'][0]['id']);
        $this->assertCount(1, $second['toc']);
    }

    public function test_cms_page_resolves_faq_blocks_and_builds_a_toc(): void
    {
        $shipping = FaqCategory::factory()->create();
        Faq::factory()->for($shipping, 'category')->create(['question' => 'Wat kost verzenden?']);
        Faq::factory()->featured()->create(['question' => 'Uitgelicht']);
        Page::query()->create(['title' => 'Verzending', 'slug' => 'verzending', 'is_published' => true, 'blocks' => [
            ['type' => 'toc', 'data' => ['enabled' => true]],
            ['type' => 'heading', 'data' => ['text' => 'Kosten']],
            ['type' => 'html', 'data' => ['html' => '<h2>Levertijd</h2><p>Snel.</p>']],
            ['type' => 'faq', 'data' => ['title' => 'Vragen', 'faq_category_id' => $shipping->id]],
            ['type' => 'faq', 'data' => ['title' => 'Meer', 'faq_category_id' => null]],
            ['type' => 'table', 'data' => ['headers' => ['Land', 'Prijs'], 'rows' => [['cells' => ['NL', '€ 4,95']]]]],
        ]]);

        $this->get(route('pages.show', 'verzending'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('pages/show')
            ->where('toc.0.id', 'kosten')
            ->where('toc.1.id', 'levertijd')
            ->where('page.blocks.1.data.id', 'kosten')
            ->where('page.blocks.3.data.faqs.0.question', 'Wat kost verzenden?')
            ->where('page.blocks.4.data.faqs.0.question', 'Uitgelicht')
            ->where('page.blocks.5.data.rows.0.cells.1', '€ 4,95'));
    }

    public function test_admin_manages_blog_categories_articles_and_new_page_blocks(): void
    {
        $admin = User::factory()->create();
        $admin->forceFill(['is_admin' => true])->save();
        $this->actingAs($admin);

        Livewire::test(CreateArticleCategory::class)->fillForm(['name' => 'Bouwtips', 'slug' => 'bouwtips', 'sort_order' => 1])->call('create')->assertHasNoFormErrors();
        $category = ArticleCategory::query()->where('slug', 'bouwtips')->sole();
        $product = Product::factory()->for(Part::factory(), 'productable')->create();

        Livewire::test(CreateArticle::class)->fillForm([
            'title' => 'Tips', 'slug' => 'tips', 'content' => '<p>Bouw.</p>', 'article_category_id' => $category->id,
            'author_name' => 'Sanne', 'product_ids' => [$product->id],
        ])->call('create')->assertHasNoFormErrors();
        $this->assertSame([$product->id], Article::query()->where('slug', 'tips')->sole()->product_ids);

        Livewire::test(CreatePage::class)->fillForm([
            'title' => 'Over ons', 'slug' => 'over-ons', 'is_published' => true,
            'blocks' => [
                ['type' => 'callout', 'data' => ['tone' => 'success', 'title' => 'Tip', 'text' => 'Sorteer op kleur.']],
                ['type' => 'cta', 'data' => ['title' => 'Vragen?', 'button_label' => 'Contact', 'button_url' => '/contact']],
                ['type' => 'stats', 'data' => ['items' => [['value' => '13.000', 'label' => 'onderdelen']]]],
            ],
        ])->call('create')->assertHasNoFormErrors();
        $this->assertSame('callout', Page::query()->where('slug', 'over-ons')->sole()->blocks[0]['type'] ?? null);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function article(array $attributes = []): Article
    {
        return Article::factory()->create([
            'slug' => fake()->unique()->slug(),
            'is_published' => true,
            'published_at' => now()->subHour(),
            ...$attributes,
        ]);
    }
}
