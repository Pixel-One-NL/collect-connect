<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Product\Queries\TrendingProductsQuery;
use App\Http\Resources\Product\ProductResource;
use App\Models\PartCategory;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Number of cards the homepage rows are designed for.
     */
    private const TRENDING_LIMIT = 5;

    private const CATEGORY_LIMIT = 4;

    public function __invoke(): Response
    {
        return inertia('index', [
            'trendingProducts' => ProductResource::collection(TrendingProductsQuery::get(self::TRENDING_LIMIT)),
            'popularCategories' => $this->popularCategories(),
        ]);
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
                'url' => route('catalog.parts', ['category_id' => $category->id], absolute: false),
            ])
            ->values()
            ->all());
    }
}
