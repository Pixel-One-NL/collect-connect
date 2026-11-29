<?php

declare(strict_types=1);

namespace App\Domain\Product\Queries;

use App\Models\Product;
use App\Models\TrendingProduct;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Collection;

/**
 * Products curated as "trending" in the admin, falling back to the best
 * stocked products. Used on the home page and as cart cross-sell.
 */
final class TrendingProductsQuery
{
    /**
     * @param  array<int, int>  $excludeIds
     * @return Collection<int, Product>
     */
    public static function get(int $limit, array $excludeIds = []): Collection
    {
        $curated = TrendingProduct::query()
            ->with(['product' => fn (Relation $product) => $product->with(ProductListingQuery::defaultWith())])
            ->whereNotIn('product_id', $excludeIds)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->limit($limit)
            ->get()
            ->map(fn (TrendingProduct $trending): ?Product => $trending->product)
            ->filter(fn (?Product $product): bool => $product !== null && $product->isPurchasable())
            ->values();

        if ($curated->isNotEmpty()) {
            return $curated->toBase();
        }

        return ProductListingQuery::base()
            ->purchasable()
            ->whereNotIn('id', $excludeIds)
            ->orderByDesc('stock')
            ->limit($limit)
            ->get()
            ->toBase();
    }
}
