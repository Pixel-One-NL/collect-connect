<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Domain\Catalog\Queries\ElementMatchQuery;
use App\Domain\Product\Queries\ProductListingQuery;
use App\Http\Controllers\Controller;
use App\Http\Resources\Minifig\MinifigSearchResource;
use App\Http\Resources\Product\ProductSearchResource;
use App\Http\Resources\Set\SetSearchResource;
use App\Models\Minifig;
use App\Models\Part;
use App\Models\Product;
use App\Models\Set;
use App\Support\ImageUrl;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    /**
     * Search parts (as products), minifigs, and sets via Scout and return
     * combined results.
     *
     * Part products are collapsed by part (one card per part, colors merged).
     * Minifigs are returned from the Minifig index. Sets are returned directly.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $query = trim((string) $request->query('q', ''));

        if ($query === '') {
            return response()->json([
                'data' => [
                    'products' => [],
                    'minifigs' => [],
                    'sets' => [],
                ],
            ]);
        }

        $partMorph = (new Part)->getMorphClass();
        $elements = ElementMatchQuery::find($query);

        // An exact element ID is the strictest match: that part in that color only.
        $products = $elements->isNotEmpty()
            ? ElementMatchQuery::constrain(Product::query(), $elements)->take(100)->get()
            : $this->searchProducts($query);

        $products = $products
            ->filter(fn (Product $product): bool => $product->productable_type === $partMorph && $product->stock > 0)
            ->values()
            ->load(ProductListingQuery::forType('part'))
            ->groupBy(fn (Product $product): string => "{$product->productable_type}_{$product->productable_id}")
            ->map(fn (EloquentCollection $variants): Product => $this->representativeVariant($variants))
            ->values();

        $minifigs = Minifig::search($query)
            ->take(40)
            ->get()
            ->load('products')
            // Shop search only returns minifigs that link to a sellable product page.
            ->filter(fn (Minifig $minifig): bool => $minifig->products->contains(
                fn (Product $product): bool => $product->stock > 0,
            ))
            ->values();

        $sets = Set::search($query)
            // Also guards against stale index entries for sets without contents.
            ->query(fn ($sets) => $sets->withContents())
            ->take(20)
            ->get();

        return response()->json([
            'data' => [
                'products' => $products
                    ->map(fn (Product $product): array => (new ProductSearchResource($product))->resolve())
                    ->values()
                    ->all(),
                'minifigs' => $minifigs
                    ->map(fn (Minifig $minifig): array => (new MinifigSearchResource($minifig))->resolve())
                    ->values()
                    ->all(),
                'sets' => $sets
                    ->map(fn (Set $set): array => (new SetSearchResource($set))->resolve())
                    ->values()
                    ->all(),
            ],
        ]);
    }

    /**
     * Part products from the search index.
     *
     * @return EloquentCollection<int, Product>
     */
    private function searchProducts(string $query): EloquentCollection
    {
        $builder = Product::search($query);

        // Typesense/Meilisearch/Algolia can filter on the indexed `type` field.
        // Collection/database engines apply where() as SQL against products and
        // have no `type` column, so they fall through to the PHP filter below.
        if (! in_array(config('scout.driver'), ['collection', 'database', 'null'], true)) {
            $builder->where('type', 'part');
        }

        return $builder->take(100)->get();
    }

    /**
     * One card per part: prefer a color variant that has its own image, so the
     * card (and the page it links to) never leads with an imageless color.
     *
     * @param  EloquentCollection<int, Product>  $variants
     */
    private function representativeVariant(EloquentCollection $variants): Product
    {
        $withImage = $variants->first(function (Product $product): bool {
            $part = $product->productable;

            return $part instanceof Part
                && ImageUrl::forPart($part, (int) $product->color_id) !== null;
        });

        return $withImage ?? $variants->firstOrFail();
    }
}
