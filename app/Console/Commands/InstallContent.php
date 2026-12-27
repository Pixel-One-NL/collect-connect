<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Article;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\Page;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class InstallContent extends Command
{
    protected $signature = 'content:install {--prune-drafts : Also delete unpublished lorem ipsum articles made by the article factory}';

    protected $description = 'Install the pages and FAQs from resources/content without overwriting editorial changes';

    private const DEMO_PAGE = 'Demo-inhoud — deze winkel gebruikt testbetalingen.';

    private const DEMO_ARTICLES = ['welkom-bij-collect2connect', 'vind-het-ontbrekende-onderdeel'];

    /** Details the law requires a shop to publish, by config key. */
    private const REQUIRED_DETAILS = [
        'shop.company.legal_name' => 'SHOP_LEGAL_NAME',
        'shop.contact.email' => 'SHOP_CONTACT_EMAIL',
        'shop.contact.phone' => 'SHOP_CONTACT_PHONE',
        'shop.contact.address' => 'SHOP_ADDRESS',
        'shop.company.coc_number' => 'SHOP_COC_NUMBER',
        'shop.company.vat_number' => 'SHOP_VAT_NUMBER',
    ];

    /** Every word Faker's lorem provider can produce. */
    private const LOREM = 'alias consequatur aut perferendis sit voluptatem accusantium doloremque aperiam eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo aspernatur odit fugit sed quia consequuntur magni dolores eos qui ratione sequi nesciunt neque dolorem ipsum dolor amet consectetur adipisci velit non numquam eius modi tempora incidunt ut labore dolore magnam aliquam quaerat enim ad minima veniam quis nostrum exercitationem ullam corporis nemo ipsam voluptas suscipit laboriosam nisi aliquid ex ea commodi autem vel eum iure reprehenderit in voluptate esse quam nihil molestiae iusto odio dignissimos ducimus blanditiis praesentium laudantium totam rem voluptatum deleniti atque corrupti quos quas molestias excepturi sint occaecati cupiditate provident perspiciatis unde omnis iste natus error similique culpa officia deserunt mollitia animi id est laborum dolorum fuga harum quidem rerum facilis expedita distinctio nam libero tempore cum soluta nobis eligendi optio cumque impedit quo porro quisquam minus quod maxime placeat facere possimus assumenda repellendus temporibus quibusdam illum fugiat nulla pariatur at vero accusamus officiis debitis necessitatibus saepe eveniet voluptates repudiandae recusandae itaque earum hic tenetur a sapiente delectus reiciendis voluptatibus maiores doloribus asperiores repellat';

    public function handle(): int
    {
        $missing = array_filter(self::REQUIRED_DETAILS, fn (string $key): bool => blank(config($key)), ARRAY_FILTER_USE_KEY);
        $holdLegalPages = $missing !== [] && app()->isProduction();

        DB::transaction(function () use ($holdLegalPages): void {
            foreach (glob(resource_path('content/pages/*.php')) ?: [] as $file) {
                $this->installPage(basename($file, '.php'), require $file, $holdLegalPages);
            }

            $this->installFaqs();
            $this->removeDemoContent();

            if ($this->option('prune-drafts')) {
                $this->pruneDrafts();
            }
        });

        if ($missing !== []) {
            $this->warn('Missing shop details: '.implode(', ', $missing).'.');
            $this->warn($holdLegalPages
                ? 'Legal pages stay unpublished. Fill in the details and run content:install again.'
                : 'Legal pages are published without these details. Production will not publish them.');
        }

        return self::SUCCESS;
    }

    /**
     * @param  array{title: string, meta_description: string, legal: bool, blocks: list<array<string, mixed>>}  $source
     */
    private function installPage(string $slug, array $source, bool $holdLegalPages): void
    {
        $page = Page::query()->firstOrNew(['slug' => $slug]);
        // Loose comparison: MySQL returns JSON objects with their keys in another order.
        $isHeldBack = $page->exists && ! $page->is_published && $page->published_at === null && $page->blocks == $source['blocks'];

        if ($page->exists && ! $isHeldBack && ! $this->isDemoPage($page)) {
            $this->line("Page kept: {$slug}");

            return;
        }

        $publish = ! ($source['legal'] && $holdLegalPages);
        if ($isHeldBack && ! $publish) {
            $this->line("Page still unpublished: {$slug}");

            return;
        }

        $page->fill([
            'title' => $source['title'],
            'meta_title' => null,
            'meta_description' => $source['meta_description'],
            'blocks' => $source['blocks'],
            'is_published' => $publish,
            'published_at' => $publish ? now() : null,
        ])->save();

        $this->info(($publish ? 'Page published: ' : 'Page installed, unpublished: ').$slug);
    }

    private function installFaqs(): void
    {
        /** @var list<array{name: string, slug: string, faqs: list<array{question: string, answer: string, replaces?: string, featured?: bool}>}> $categories */
        $categories = require resource_path('content/faqs.php');

        foreach ($categories as $categoryOrder => $source) {
            $category = FaqCategory::query()->firstOrCreate(['slug' => $source['slug']], ['name' => $source['name'], 'sort_order' => $categoryOrder]);

            foreach ($source['faqs'] as $order => $item) {
                $faq = Faq::query()->firstOrCreate(['question' => $item['question']], [
                    'faq_category_id' => $category->id,
                    'answer' => $item['answer'],
                    'sort_order' => $order,
                    'is_featured' => $item['featured'] ?? false,
                    'is_published' => true,
                ]);

                if (isset($item['replaces']) && $faq->answer === $item['replaces']) {
                    $faq->update(['answer' => $item['answer']]);
                }
            }
        }
    }

    private function removeDemoContent(): void
    {
        $contact = Page::query()->where('slug', 'contact')->first();
        if ($contact !== null && $this->isDemoPage($contact)) {
            $contact->delete();
            $this->info('Demo page removed: contact');
        }

        foreach (Article::query()->whereIn('slug', self::DEMO_ARTICLES)->where('content', 'like', '%Demo-artikel%')->get() as $article) {
            $article->delete();
            $this->info("Demo article removed: {$article->title}");
        }
    }

    private function pruneDrafts(): void
    {
        $drafts = Article::query()
            ->where('is_published', false)
            ->whereNull(['published_at', 'meta_title', 'meta_description', 'article_category_id', 'author_name', 'author_role', 'product_ids', 'cloudflare_image_id'])
            ->get()
            ->filter(fn (Article $article): bool => $this->isLorem($article->title) && $this->isLorem((string) $article->content));

        foreach ($drafts as $draft) {
            $draft->delete();
            $this->info("Draft removed: {$draft->title}");
        }
    }

    private function isDemoPage(Page $page): bool
    {
        return str_contains((string) json_encode($page->blocks, JSON_UNESCAPED_UNICODE), self::DEMO_PAGE);
    }

    private function isLorem(string $text): bool
    {
        $words = preg_split('/[\s.]+/', Str::lower($text), flags: PREG_SPLIT_NO_EMPTY) ?: [];

        return $words !== [] && array_diff($words, explode(' ', self::LOREM)) === [];
    }
}
