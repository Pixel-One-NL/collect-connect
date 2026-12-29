<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Catalog\Queries\ColorBrickImagesQuery;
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
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Number of cards the homepage rows are designed for.
     */
    private const TRENDING_LIMIT = 6;

    private const COLOR_LIMIT = 16;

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
            'colors' => fn (): array => $this->colors(),
            'faqs' => $faqs,
            'minifigThemes' => fn (): array => collect(MinifigThemeQuery::available())->whereNull('parent_id')->take(5)->values()->all(),
        ]);
    }

    /**
     * Colours with the most parts in stock, for "Shop op kleur".
     *
     * @return array<int, array{id: int, name: string, hex: string, is_transparent: bool, image: string|null, count: int}>
     */
    private function colors(): array
    {
        $colors = Color::query()
            ->real()
            ->whereHas('products', self::purchasableParts(...))
            ->withCount(['products' => self::purchasableParts(...)])
            ->orderByDesc('products_count')
            ->limit(self::COLOR_LIMIT)
            ->get();
        $images = ColorBrickImagesQuery::get($colors->modelKeys());

        return $colors
            ->map(fn (Color $color): array => ['id' => $color->id, 'name' => $color->name, 'hex' => $color->hex, 'is_transparent' => (bool) $color->is_transparent, 'image' => $images[$color->id] ?? null, 'count' => (int) $color->products_count])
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
    private static function purchasableParts(Builder $product): Builder
    {
        return $product->purchasable()->where('productable_type', (new Part)->getMorphClass());
    }
}
