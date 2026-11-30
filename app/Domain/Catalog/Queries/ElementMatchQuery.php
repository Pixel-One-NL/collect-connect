<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Queries;

use App\Models\Element;
use App\Models\Part;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/**
 * Resolves a search term to LEGO elements and limits products to them.
 *
 * An element ID is the strictest number a shopper can search: one part in one
 * color. Rebrickable and BrickLink split parts differently, so the element's
 * part matches every part that shares its BrickLink number.
 */
final class ElementMatchQuery
{
    /**
     * Elements whose ID is exactly the term.
     *
     * @return Collection<int, Element>
     */
    public static function find(string $term): Collection
    {
        $term = trim($term);

        if ($term === '') {
            return new Collection;
        }

        return Element::query()->with('part:id,bricklink_id')->where('element_id', $term)->get();
    }

    /**
     * Limit products to the part products in the color of one of the elements.
     *
     * @param  Builder<Product>  $products
     * @param  Collection<int, Element>  $elements
     * @return Builder<Product>
     */
    public static function constrain(Builder $products, Collection $elements): Builder
    {
        return $products
            ->where('products.productable_type', (new Part)->getMorphClass())
            ->where(function (Builder $matches) use ($elements): void {
                foreach ($elements as $element) {
                    $bricklinkId = $element->part?->bricklink_id;

                    $matches->orWhere(fn (Builder $match) => $match
                        ->where('products.color_id', $element->color_id)
                        ->whereIn('products.productable_id', Part::query()
                            ->select('id')
                            ->whereKey($element->part_id)
                            ->when($bricklinkId !== null && $bricklinkId !== '', fn (Builder $parts) => $parts->orWhere('bricklink_id', $bricklinkId))));
                }
            });
    }
}
