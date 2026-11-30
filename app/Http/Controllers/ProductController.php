<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Product\Queries\ProductListingQuery;
use App\Http\Resources\Product\ProductResource;
use App\Http\Resources\Set\SetResource;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\Product;
use App\Models\Set;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(Request $request, Product $product): Response
    {
        $product->load(ProductListingQuery::defaultWith());

        $suggestions = collect();

        if ($product->productable instanceof Part) {
            $product->productable->load(['elements', 'bricklinkSiblings.elements']);

            $bricklinkId = str($product->productable->bricklink_id)
                ->replaceMatches('/[a-zA-Z].*/', '')
                ->toString();

            $suggestions = Product::query()
                ->whereMorphedTo('productable', Part::class)
                ->whereHas('productable', function ($query) use ($bricklinkId): void {
                    $query->where('bricklink_id', 'like', "{$bricklinkId}%");
                })
                ->where('id', '!=', $product->id)
                ->where('productable_id', '!=', $product->productable_id)
                ->purchasable()
                ->with(ProductListingQuery::forType('part'))
                ->limit(10)
                ->get()
                ->unique(fn (Product $product): string => "{$product->productable_type}-{$product->productable_id}");
        }

        if ($product->productable instanceof Minifig) {
            $suggestions = Product::query()
                ->whereMorphedTo('productable', Minifig::class)
                ->where('id', '!=', $product->id)
                ->purchasable()
                ->with(ProductListingQuery::forType('minifig'))
                ->orderByDesc('stock')
                ->limit(10)
                ->get();
        }

        $relatedSets = Set::query()->whereHas('latestInventory', function ($inventory) use ($product): void {
            if ($product->productable instanceof Part) {
                $inventory->whereHas('parts', fn ($parts) => $parts->where('parts.id', $product->productable_id)->where('inventory_parts.color_id', $product->color_id));
            } else {
                $inventory->whereHas('minifigs', fn ($minifigs) => $minifigs->where('minifigs.id', $product->productable_id));
            }
        })->orderByDesc('year')->paginate(12, pageName: 'sets_page')->withQueryString();

        $printVariants = $product->productable instanceof Part
            ? $this->printVariants($product->productable)
            : collect();

        return inertia('shop/product', [
            'print_variants' => ProductResource::collection($printVariants),
            'product' => ProductResource::make($product),
            'suggestions' => ProductResource::collection($suggestions),
            'related_sets' => SetResource::collection($relatedSets),
        ]);
    }

    /**
     * Printed versions of a part ("3024pb026" for "3024"), one product per part,
     * best stocked colour first.
     *
     * @return Collection<int, Product>
     */
    protected function printVariants(Part $part): Collection
    {
        $base = str($part->bricklink_id)->replaceMatches('/[a-zA-Z].*/', '')->toString();

        if ($base === '') {
            return new Collection;
        }

        return Product::query()
            ->whereMorphedTo('productable', Part::class)
            ->whereHas('productable', fn ($query) => $query
                ->where('id', '!=', $part->id)
                ->where(fn ($match) => $match->where('bricklink_id', 'like', "{$base}pb%")->orWhere('bricklink_id', 'like', "{$base}pr%")))
            ->purchasable()
            ->with(ProductListingQuery::forType('part'))
            ->orderByDesc('stock')
            ->limit(24)
            ->get()
            ->unique('productable_id')
            ->take(8)
            ->values();
    }
}
