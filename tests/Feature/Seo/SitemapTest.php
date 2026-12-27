<?php

declare(strict_types=1);

namespace Tests\Feature\Seo;

use App\Models\Page;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SitemapTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['app.url' => 'https://shop.test']);
    }

    public function test_static_pages_are_listed_on_the_configured_domain(): void
    {
        $xml = $this->xml('static');

        foreach (['', 'onderdelen', 'minifiguren', 'nieuw', 'kleuren', 'sets', 'blog', 'klantenservice', 'contact'] as $path) {
            $this->assertStringContainsString("<loc>https://shop.test/{$path}</loc>", $xml);
        }

        $this->get('/sitemap.xml')->assertOk()->assertSee('<loc>https://shop.test/sitemaps/products/1.xml</loc>', false);
    }

    public function test_only_active_products_and_categories_with_stock_are_listed(): void
    {
        [$stocked, $empty] = PartCategory::factory()->count(2)->create()->all();
        $active = $this->product($stocked, ['stock' => 4]);
        $soldOut = $this->product($empty, ['stock' => 0]);
        $inactive = $this->product($empty, ['stock' => 4, 'is_active' => false]);

        $products = $this->xml('products');
        $this->assertStringContainsString("/products/{$active->id}</loc><lastmod>{$active->fresh()?->updated_at?->toAtomString()}</lastmod>", $products);
        $this->assertStringContainsString("/products/{$soldOut->id}</loc>", $products);
        $this->assertStringNotContainsString("/products/{$inactive->id}</loc>", $products);

        $categories = $this->xml('categories');
        $this->assertStringContainsString("https://shop.test/onderdelen?category_id={$stocked->id}</loc>", $categories);
        $this->assertStringNotContainsString("category_id={$empty->id}</loc>", $categories);
    }

    public function test_only_published_pages_are_listed(): void
    {
        Page::query()->create(['title' => 'Verzending', 'slug' => 'verzending', 'is_published' => true]);
        Page::query()->create(['title' => 'Concept', 'slug' => 'concept', 'is_published' => false]);

        $xml = $this->xml('pages');

        $this->assertStringContainsString('https://shop.test/pages/verzending</loc>', $xml);
        $this->assertStringNotContainsString('concept', $xml);
    }

    public function test_robots_txt_blocks_private_pages_and_names_the_sitemap(): void
    {
        $robots = $this->get('/robots.txt')->assertOk()->assertHeader('Content-Type', 'text/plain; charset=UTF-8')->getContent();

        $this->assertStringContainsString("Disallow: /cart\nDisallow: /checkout\nDisallow: /account\nDisallow: /dashboard\n", (string) $robots);
        $this->assertStringEndsWith("Sitemap: https://shop.test/sitemap.xml\n", (string) $robots);
        // A static file would be served instead of the route.
        $this->assertFileDoesNotExist(public_path('robots.txt'));
    }

    /** @param  array<string, mixed>  $attributes */
    private function product(PartCategory $category, array $attributes): Product
    {
        $part = Part::factory()->create(['part_category_id' => $category->id]);

        return Product::factory()->create(['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, ...$attributes]);
    }

    private function xml(string $type): string
    {
        return (string) $this->get("/sitemaps/{$type}/1.xml")->assertOk()->getContent();
    }
}
