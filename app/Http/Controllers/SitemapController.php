<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Minifig;
use App\Models\Page;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use App\Models\Set;
use App\Support\Seo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use InvalidArgumentException;

class SitemapController extends Controller
{
    private const PAGE_SIZE = 1000;

    public function __invoke(): Response
    {
        $xml = Cache::remember('sitemap:index:'.sha1((string) config('app.url')), 300, function (): string {
            $xml = '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
            foreach (['static', 'products', 'categories', 'sets', 'pages', 'articles'] as $type) {
                $count = $type === 'static' ? 1 : $this->query($type)->count();
                for ($page = 1; $page <= max(1, (int) ceil($count / self::PAGE_SIZE)); $page++) {
                    $xml .= '<sitemap><loc>'.e(Seo::url(route('sitemap.child', ['type' => $type, 'page' => $page], absolute: false))).'</loc></sitemap>';
                }
            }

            return $xml.'</sitemapindex>';
        });

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    public function show(string $type, int $page): Response
    {
        abort_unless(in_array($type, ['static', 'products', 'categories', 'sets', 'pages', 'articles'], true) && $page > 0, 404);
        $xml = Cache::remember('sitemap:'.sha1((string) config('app.url')).':'.$type.':'.$page, 300, function () use ($type, $page): string {
            if ($type === 'static') {
                abort_unless($page === 1, 404);
                $urls = array_map(
                    fn (string $name): array => [route($name, absolute: false), null],
                    ['home', 'catalog.parts', 'catalog.minifigs', 'catalog.new', 'colors.index', 'sets.index', 'blog.index', 'support.index', 'contact'],
                );
            } else {
                $records = $this->query($type)->orderBy('id')->forPage($page, self::PAGE_SIZE)->get();
                abort_if($page > 1 && $records->isEmpty(), 404);
                $urls = $records->map(fn (Model $record): array => [match ($type) {
                    'products' => route('product.show', $record, absolute: false),
                    'categories' => route('catalog.parts', ['category_id' => $record->getKey()], absolute: false),
                    'sets' => route('sets.show', $record, absolute: false),
                    'pages' => route('pages.show', $record, absolute: false),
                    'articles' => route('blog.show', $record, absolute: false),
                }, $record->getAttribute('updated_at')?->toAtomString()]);
            }
            $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
            foreach ($urls as [$path, $modified]) {
                $xml .= '<url><loc>'.e(Seo::url($path)).'</loc>'.($modified === null ? '' : "<lastmod>{$modified}</lastmod>").'</url>';
            }

            return $xml.'</urlset>';
        });

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    /**
     * Pages with a noindex tag, such as search, stay crawlable: a blocked page never shows that tag.
     */
    public function robots(): Response
    {
        $lines = [
            'User-agent: *',
            ...array_map(fn (string $path): string => "Disallow: {$path}", ['/cart', '/checkout', '/account', '/dashboard']),
            '',
            'Sitemap: '.Seo::url(route('sitemap', absolute: false)),
        ];

        return response(implode("\n", $lines)."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    /** @return Builder<Article>|Builder<Page>|Builder<PartCategory>|Builder<Product>|Builder<Set> */
    private function query(string $type): Builder
    {
        return match ($type) {
            'products' => Product::query()->where('is_active', true)->whereHasMorph('productable', [Part::class, Minifig::class])->select('id', 'updated_at'),
            'categories' => PartCategory::query()->whereHas('parts.products', fn (Builder $product) => $product->where('is_active', true)->where('stock', '>', 0))->select('id'),
            'sets' => Set::query()->withContents()->select('id'),
            'pages' => Page::query()->published()->select('id', 'slug', 'updated_at'),
            'articles' => Article::query()->published()->select('id', 'slug', 'updated_at'),
            default => throw new InvalidArgumentException('Unknown sitemap type.'),
        };
    }
}
