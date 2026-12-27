<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Content\Placeholders;
use App\Domain\Minifig\Queries\MinifigThemeQuery;
use App\Domain\Product\Queries\TrendingProductsQuery;
use App\Http\Resources\Product\ProductResource;
use App\Models\Color;
use App\Models\Faq;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use App\Support\Seo;
use App\Support\StructuredData;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Number of cards the homepage rows are designed for.
     */
    private const TRENDING_LIMIT = 6;

    private const COLOR_LIMIT = 16;

    public const STATS_CACHE_KEY = 'home.stats';

    private const CATEGORY_LIMIT = 4;

    public function __invoke(Seo $seo): Response
    {
        $faqs = Faq::query()->published()->where('is_featured', true)->with('category')->orderBy('sort_order')->limit(6)->get()
            ->map(Placeholders::faq(...))->values()->all();

        $seo->page(
            title: 'Losse LEGO® onderdelen en minifiguren kopen',
            description: 'Losse LEGO® onderdelen en minifiguren per stuk, met actuele voorraad. Zoek op onderdeelnummer, kleur of set en bestel precies wat je mist.',
            path: '/',
        )->schema(StructuredData::organization(), StructuredData::website(), StructuredData::faq($faqs));

        return inertia('index', [
            'trendingProducts' => ProductResource::collection(TrendingProductsQuery::get(self::TRENDING_LIMIT)),
            'popularCategories' => $this->popularCategories(),
            'stats' => fn (): array => $this->stats(),
            'colors' => fn (): array => $this->colors(),
            'faqs' => $faqs,
            'minifigThemes' => fn (): array => collect(MinifigThemeQuery::available())->whereNull('parent_id')->take(5)->values()->all(),
        ]);
    }

    /**
     * Headline figures for the hero, cached for ten minutes.
     *
     * @return array{pieces: int, categories: int, colors: int, lowest_price: int}
     */
    private function stats(): array
    {
        return Cache::remember(self::STATS_CACHE_KEY, now()->addMinutes(10), fn (): array => [
            'pieces' => (int) Product::query()->purchasable()->sum('stock'),
            'categories' => PartCategory::query()->whereHas('parts.products', self::purchasable(...))->count(),
            'colors' => Product::query()->purchasable()->where('productable_type', (new Part)->getMorphClass())->distinct()->count('color_id'),
            'lowest_price' => (int) (Product::query()->purchasable()->where('price', '>', 0)->min('price') ?? 0),
        ]);
    }

    /**
     * Colours with the most parts in stock, for "Shop op kleur".
     *
     * @return array<int, array{id: int, name: string, hex: string, is_transparent: bool}>
     */
    private function colors(): array
    {
        return Color::query()
            ->whereHas('products', self::purchasableParts(...))
            ->withCount(['products' => self::purchasableParts(...)])
            ->orderByDesc('products_count')
            ->limit(self::COLOR_LIMIT)
            ->get()
            ->map(fn (Color $color): array => ['id' => $color->id, 'name' => $color->name, 'hex' => $color->hex, 'is_transparent' => (bool) $color->is_transparent])
            ->values()
            ->all();
    }

    /**
     * Part categories with the most parts that are actually in stock.
     *
     * @return list<array{id: int, name: string, url: string}>
     */
    private function popularCategories(): array
    {
        $inStockParts = fn (Builder $part) => $part->whereHas(
            'products',
            fn (Builder $product) => $product->where('stock', '>', 0),
        );

        return array_values(PartCategory::query()
            ->withCount(['parts' => $inStockParts])
            ->whereHas('parts', $inStockParts)
            ->orderByDesc('parts_count')
            ->orderBy('name')
            ->limit(self::CATEGORY_LIMIT)
            ->get()
            ->map(fn (PartCategory $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'url' => route('catalog.parts', ['categories' => [$category->id]], absolute: false),
            ])
            ->values()
            ->all());
    }

    /**
     * @param  Builder<Product>  $product
     * @return Builder<Product>
     */
    private static function purchasable(Builder $product): Builder
    {
        return $product->purchasable();
    }

    /**
     * @param  Builder<Product>  $product
     * @return Builder<Product>
     */
    private static function purchasableParts(Builder $product): Builder
    {
        return $product->purchasable()->where('productable_type', (new Part)->getMorphClass());
    }
}
