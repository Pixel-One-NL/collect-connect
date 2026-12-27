<?php

declare(strict_types=1);

namespace Tests\Feature\Seo;

use App\Models\Article;
use App\Models\Color;
use App\Models\Faq;
use App\Models\Minifig;
use App\Models\Page;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use App\Models\Set;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Support\Seo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SeoTagsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Outside production every page is kept out of search engines.
        $this->app->detectEnvironment(fn (): string => 'production');
        config(['app.url' => 'https://shop.test', 'shop.name' => 'Collect2Connect']);
    }

    /** @return array<string, array{string, string, string}> */
    public static function staticPages(): array
    {
        return [
            'home' => ['/', 'Losse LEGO® onderdelen en minifiguren kopen – Collect2Connect', 'https://shop.test/'],
            'contact' => ['/contact?onderwerp=retour', 'Contact – Collect2Connect', 'https://shop.test/contact'],
            'support' => ['/klantenservice', 'Klantenservice – Collect2Connect', 'https://shop.test/klantenservice'],
            'colours' => ['/kleuren', 'LEGO® kleuren – Collect2Connect', 'https://shop.test/kleuren'],
        ];
    }

    #[DataProvider('staticPages')]
    public function test_static_pages_render_their_tags_on_the_server(string $url, string $title, string $canonical): void
    {
        $html = $this->html($url);

        $this->assertSame(1, substr_count($this->headHtml($html), '<title'));
        $this->assertStringContainsString('<title data-inertia="">'.$title.'</title>', $html);
        $this->assertSame($canonical, $this->canonical($html));
        $this->assertStringStartsWith('index', $this->meta($html, 'robots'));
        $this->assertGreaterThan(50, mb_strlen($this->meta($html, 'description')));
        $this->assertLessThanOrEqual(161, mb_strlen($this->meta($html, 'description')));
        $this->assertSame($title, $this->meta($html, 'og:title'));
        $this->assertSame('https://shop.test/images/og-default.png', $this->meta($html, 'og:image'));
        $this->assertSame('summary_large_image', $this->meta($html, 'twitter:card'));
    }

    public function test_the_same_tags_are_shared_with_inertia_also_on_partial_reloads(): void
    {
        $this->get('/contact')->assertInertia(fn (Assert $page) => $page
            ->where('head.0', '<title data-inertia="">Contact – Collect2Connect</title>')
            ->reloadOnly('subject', fn (Assert $reload) => $reload->has('head')));
    }

    public function test_every_page_is_kept_out_of_search_engines_outside_production(): void
    {
        $this->app->detectEnvironment(fn (): string => 'staging');

        $this->assertSame('noindex, follow', $this->meta($this->html('/'), 'robots'));
    }

    public function test_private_and_search_pages_are_not_indexed(): void
    {
        foreach (['/cart', '/login', '/register', '/forgot-password', '/herroepen', '/nieuwsbrief/afmelden', '/zoeken?q=3024'] as $url) {
            $this->assertSame('noindex, follow', $this->meta($this->html($url), 'robots'), $url);
        }

        $this->actingAs(User::factory()->create());
        $this->assertSame('noindex, follow', $this->meta($this->html('/account'), 'robots'));
    }

    public function test_unknown_pages_are_not_indexed(): void
    {
        $this->assertSame('noindex, follow', $this->meta((string) $this->get('/bestaat-niet')->assertNotFound()->getContent(), 'robots'));
    }

    public function test_single_category_and_colour_pages_are_indexed_and_other_filters_are_not(): void
    {
        $category = PartCategory::factory()->create(['name' => 'Plates']);
        $color = Color::factory()->create(['name' => 'Rood']);
        $this->part(['part_category_id' => $category->id], ['color_id' => $color->id]);

        $html = $this->html("/onderdelen?categories[]={$category->id}");
        $this->assertSame("https://shop.test/onderdelen?category_id={$category->id}", $this->canonical($html));
        $this->assertStringContainsString('LEGO® Plates – Collect2Connect</title>', $html);
        $this->assertStringContainsString('Plates', $this->meta($html, 'description'));
        $this->assertStringStartsWith('index', $this->meta($html, 'robots'));

        $html = $this->html("/onderdelen?colors[]={$color->id}");
        $this->assertSame("https://shop.test/onderdelen?color_id={$color->id}", $this->canonical($html));
        $this->assertStringContainsString('LEGO® Onderdelen in Rood – Collect2Connect</title>', $html);
        $this->assertStringStartsWith('index', $this->meta($html, 'robots'));

        foreach (["categories[]={$category->id}&colors[]={$color->id}", 'in_stock=0', 'price_min=1', 'categories[]=99999'] as $query) {
            $html = $this->html("/onderdelen?{$query}");
            $this->assertSame('https://shop.test/onderdelen', $this->canonical($html), $query);
            $this->assertSame('noindex, follow', $this->meta($html, 'robots'), $query);
        }

        $html = $this->html("/onderdelen?category_id={$category->id}&sort=name");
        $this->assertSame("https://shop.test/onderdelen?category_id={$category->id}", $this->canonical($html));
        $this->assertSame('noindex, follow', $this->meta($html, 'robots'));
    }

    public function test_following_catalog_pages_have_their_own_canonical(): void
    {
        $part = Part::factory()->create();
        Product::factory()->count(49)->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'stock' => 1]);

        $html = $this->html('/onderdelen?page=2');

        $this->assertSame('https://shop.test/onderdelen?page=2', $this->canonical($html));
        $this->assertStringContainsString('– pagina 2 – Collect2Connect</title>', $html);
        $this->assertStringStartsWith('index', $this->meta($html, 'robots'));
        $this->assertSame('noindex, follow', $this->meta($this->html('/onderdelen?page=9'), 'robots'));
    }

    public function test_minifig_overview_and_empty_new_arrivals(): void
    {
        $minifig = Minifig::factory()->create();
        Product::factory()->create(['productable_type' => $minifig->getMorphClass(), 'productable_id' => $minifig->id, 'stock' => 1, 'created_at' => now()->subYear()]);

        $html = $this->html('/minifiguren');
        $this->assertStringContainsString('LEGO® minifiguren – Collect2Connect</title>', $html);
        $this->assertStringStartsWith('index', $this->meta($html, 'robots'));
        $this->assertSame('noindex, follow', $this->meta($this->html('/nieuw'), 'robots'));
    }

    public function test_product_page_describes_the_offer(): void
    {
        ShippingMethod::factory()->create();
        $product = $this->part(['name' => 'Plate 1 x 1', 'bricklink_id' => '3024', 'weight_grams' => 0.2], ['color_id' => Color::factory()->create(['name' => 'Rood', 'bricklink_color_id' => '5'])->id, 'price' => 15, 'stock' => 7]);

        $html = $this->html("/products/{$product->id}?sets_page=2");
        $schema = $this->schema($html, 'Product');

        $this->assertStringContainsString('<title data-inertia="">Plate 1 x 1 in Rood (3024) – Collect2Connect</title>', $html);
        $this->assertSame("https://shop.test/products/{$product->id}", $this->canonical($html));
        $this->assertSame('3024', $schema['mpn']);
        $this->assertSame((string) $product->id, $schema['sku']);
        $this->assertSame('LEGO', $schema['brand']['name']);
        $this->assertSame('0.15', $schema['offers']['price']);
        $this->assertSame('EUR', $schema['offers']['priceCurrency']);
        $this->assertSame('https://schema.org/InStock', $schema['offers']['availability']);
        $this->assertSame('https://schema.org/NewCondition', $schema['offers']['itemCondition']);
        $this->assertSame(14, $schema['offers']['hasMerchantReturnPolicy']['merchantReturnDays']);
        $this->assertCount(1, $schema['offers']['shippingDetails']);
        $this->assertSame('6.95', $schema['offers']['shippingDetails'][0]['shippingRate']['value']);
        $this->assertSame('NL', $schema['offers']['shippingDetails'][0]['shippingDestination']['addressCountry']);
        $this->assertSame('Home', $this->schema($html, 'BreadcrumbList')['itemListElement'][0]['name']);
    }

    public function test_sold_out_products_stay_indexed_and_inactive_products_do_not(): void
    {
        $soldOut = $this->html('/products/'.$this->part([], ['stock' => 0, 'price' => 15])->id);
        $this->assertStringStartsWith('index', $this->meta($soldOut, 'robots'));
        $this->assertSame('https://schema.org/OutOfStock', $this->schema($soldOut, 'Product')['offers']['availability']);
        $this->assertArrayNotHasKey('shippingDetails', $this->schema($soldOut, 'Product')['offers']);

        $inactive = $this->html('/products/'.$this->part([], ['is_active' => false, 'price' => 15])->id);
        $this->assertSame('noindex, follow', $this->meta($inactive, 'robots'));
        $this->assertArrayNotHasKey('offers', $this->schema($inactive, 'Product'));
    }

    public function test_values_cannot_break_out_of_the_tags(): void
    {
        $evil = '</script><script>alert(1)</script>"><img src=x onerror=alert(1)>';
        $product = $this->part([], ['commerce_title' => $evil, 'price' => 15]);

        $html = $this->html("/products/{$product->id}");
        $head = $this->headHtml($html);

        $this->assertStringNotContainsString('<script>alert', $head);
        $this->assertStringNotContainsString('<img src=x', $head);
        $this->assertStringStartsWith($evil, $this->schema($html, 'Product')['name']);
        $this->assertStringStartsWith('</script>', html_entity_decode($this->meta($html, 'og:title'), ENT_QUOTES));
    }

    public function test_home_describes_the_shop_and_only_visible_questions(): void
    {
        $html = $this->html('/');
        $this->assertSame('Collect2Connect', $this->schema($html, 'OnlineStore')['name']);
        $this->assertSame('https://shop.test/zoeken?q={search_term_string}', $this->schema($html, 'WebSite')['potentialAction']['target']['urlTemplate']);
        $this->assertNull($this->schema($html, 'FAQPage'));

        Faq::factory()->featured()->create(['question' => 'Zichtbaar?']);
        Faq::factory()->featured()->unpublished()->create();
        $faq = $this->schema($this->html('/'), 'FAQPage');
        $this->assertSame(['Zichtbaar?'], array_column($faq['mainEntity'], 'name'));
    }

    public function test_blog_and_article(): void
    {
        $article = Article::factory()->create(['title' => 'Sorteren op kleur', 'slug' => 'sorteren', 'meta_description' => 'Zo sorteer je.', 'author_name' => 'Coco', 'is_published' => true]);

        $this->assertSame('https://shop.test/blog', $this->canonical($this->html('/blog?categorie=onbekend')));

        $html = $this->html('/blog/sorteren');
        $schema = $this->schema($html, 'Article');
        $this->assertStringContainsString('Sorteren op kleur – Collect2Connect</title>', $html);
        $this->assertSame('Zo sorteer je.', $this->meta($html, 'description'));
        $this->assertSame('article', $this->meta($html, 'og:type'));
        $this->assertSame('Coco', $schema['author']['name']);
        $this->assertSame($article->publicationDate()?->toIso8601String(), $schema['datePublished']);
    }

    public function test_cms_page_falls_back_to_its_own_text(): void
    {
        Page::query()->create(['title' => 'Verzending', 'slug' => 'verzending', 'is_published' => true, 'blocks' => [['type' => 'html', 'data' => ['html' => '<h2>Tarieven</h2><p>We verzenden met PostNL.</p>']]]]);

        $html = $this->html('/pages/verzending');

        $this->assertSame('Tarieven We verzenden met PostNL.', $this->meta($html, 'description'));
        $this->assertSame('https://shop.test/pages/verzending', $this->canonical($html));
    }

    public function test_set_pages(): void
    {
        $set = Set::factory()->create(['name' => 'Falcon', 'set_num' => '75192-1']);

        // Without contents there is nothing to find on the page.
        $html = $this->html("/sets/{$set->getRouteKey()}?color_id=3");
        $this->assertStringContainsString('Falcon (75192-1) onderdelen – Collect2Connect</title>', $html);
        $this->assertStringEndsWith("/sets/{$set->getRouteKey()}", $this->canonical($html));
        $this->assertSame('noindex, follow', $this->meta($html, 'robots'));

        $html = $this->html('/sets?q=falcon');
        $this->assertSame('https://shop.test/sets', $this->canonical($html));
        $this->assertSame('noindex, follow', $this->meta($html, 'robots'));
    }

    public function test_the_shop_name_is_not_repeated_in_a_title(): void
    {
        $this->assertStringContainsString('>Over Collect2Connect</title>', app(Seo::class)->page('Over Collect2Connect', null, '/pages/over-ons')->tags()[0]);
    }

    /**
     * @param  array<string, mixed>  $part
     * @param  array<string, mixed>  $product
     */
    private function part(array $part = [], array $product = []): Product
    {
        $model = Part::factory()->create($part);

        return Product::factory()->create(['productable_type' => $model->getMorphClass(), 'productable_id' => $model->id, 'stock' => 5, ...$product]);
    }

    private function html(string $url): string
    {
        return (string) $this->get($url)->assertOk()->getContent();
    }

    private function headHtml(string $html): string
    {
        return substr($html, 0, (int) strpos($html, '</head>'));
    }

    private function meta(string $html, string $name): string
    {
        $this->assertSame(1, preg_match_all('/<meta data-inertia="'.preg_quote($name, '/').'" (?:name|property)="[^"]+" content="([^"]*)">/', $this->headHtml($html), $matches), "One {$name} tag expected.");

        return $matches[1][0];
    }

    private function canonical(string $html): string
    {
        $this->assertSame(1, preg_match_all('/<link data-inertia="canonical" rel="canonical" href="([^"]*)">/', $html, $matches));

        return html_entity_decode($matches[1][0]);
    }

    /** @return array<string, mixed>|null */
    private function schema(string $html, string $type): ?array
    {
        $this->assertSame(1, preg_match('/<script data-inertia="schema" type="application\/ld\+json">(.*?)<\/script>/s', $html, $match));

        return collect(json_decode($match[1], true, flags: JSON_THROW_ON_ERROR)['@graph'])->firstWhere('@type', $type);
    }
}
