<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Queries;

use App\Models\Part;
use App\Models\Pivots\PartColor;
use App\Support\ImageVariant;

class ColorBrickImagesQuery
{
    /** Bricks that can stand for a colour, by BrickLink number and in order of preference: 1 x 2, 1 x 1, 2 x 2, 2 x 4. */
    private const BRICKS = ['3004', '3005', '3003', '3001'];

    /**
     * A photo per colour: the preferred brick, with the other bricks filling the gaps.
     *
     * @param  array<int, int>  $colorIds
     * @return array<int, string> colour id => image url
     */
    public static function get(array $colorIds): array
    {
        return Part::query()
            ->whereIn('bricklink_id', self::BRICKS)
            ->with(['partColors' => fn ($partColors) => $partColors->whereIn('color_id', $colorIds)])
            ->get()
            ->sortBy(fn (Part $part): int|false => array_search($part->bricklink_id, self::BRICKS, true))
            ->map(fn (Part $part): array => $part->partColors
                ->mapWithKeys(fn (PartColor $partColor): array => [$partColor->color_id => $partColor->imageUrl(ImageVariant::Medium)])
                ->filter()
                ->all())
            ->reduce(fn (array $chosen, array $images): array => $chosen + $images, []);
    }
}
