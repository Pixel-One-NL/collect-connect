<?php

declare(strict_types=1);

namespace App\Support;

/**
 * BrickLink renumbers printed parts with more digits once a mold has many prints:
 * 14769pb196 became 14769pb0196. Rebrickable follows later, so both spellings occur.
 */
final class BricklinkPrintNumber
{
    /**
     * The other spellings of a printed part number, in lower case.
     *
     * @return list<string>
     */
    public static function variants(string $bricklinkId): array
    {
        $bricklinkId = strtolower($bricklinkId);

        if (! preg_match('/^(.+pb)(\d{2,4})(\D.*)?$/', $bricklinkId, $matches)) {
            return [];
        }

        $variants = array_map(
            fn (int $width): string => $matches[1].str_pad((string) (int) $matches[2], $width, '0', STR_PAD_LEFT).($matches[3] ?? ''),
            [2, 3, 4],
        );

        return array_values(array_diff(array_unique($variants), [$bricklinkId]));
    }
}
