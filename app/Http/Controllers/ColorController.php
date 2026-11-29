<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Color;
use App\Models\Part;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Response;

class ColorController extends Controller
{
    /**
     * Every colour with parts in stock, for the "Kleuren" overview.
     */
    public function index(): Response
    {
        return inertia('colors/index', [
            'colors' => Color::query()
                ->whereHas('products', self::purchasableParts(...))
                ->withCount(['products' => self::purchasableParts(...)])
                ->orderBy('name')
                ->get()
                ->map(fn (Color $color): array => [
                    'id' => $color->id,
                    'name' => $color->name,
                    'hex' => $color->hex,
                    'is_transparent' => (bool) $color->is_transparent,
                    'count' => (int) $color->products_count,
                ])
                ->values()
                ->all(),
        ]);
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
