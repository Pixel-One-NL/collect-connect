<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Catalog\Queries\ColorBrickImagesQuery;
use App\Models\Color;
use App\Models\Part;
use App\Models\Product;
use App\Support\Seo;
use App\Support\StructuredData;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Response;

class ColorController extends Controller
{
    /**
     * Every colour with parts in stock, for the "Kleuren" overview.
     */
    public function index(Seo $seo): Response
    {
        $path = route('colors.index', absolute: false);

        $seo->page(
            title: 'LEGO® kleuren',
            description: 'Alle LEGO® kleuren met losse onderdelen op voorraad. Kies een kleur en bekijk welke stenen, plates en tegels je direct kunt bestellen.',
            path: $path,
        )->schema(StructuredData::breadcrumbs(['Kleuren' => $path]));

        $colors = Color::query()->real()
            ->whereHas('products', self::purchasableParts(...))
            ->withCount(['products' => self::purchasableParts(...)])
            ->orderBy('name')
            ->get();
        $images = ColorBrickImagesQuery::get($colors->modelKeys());

        return inertia('colors/index', [
            'colors' => $colors
                ->map(fn (Color $color): array => [
                    'id' => $color->id,
                    'name' => $color->name,
                    'hex' => $color->hex,
                    'is_transparent' => (bool) $color->is_transparent,
                    'image' => $images[$color->id] ?? null,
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
