<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Builds Rebrickable CDN source URLs for backend image import jobs only; the
 * storefront shows images from Cloudflare Images.
 */
final class RebrickableImageUrl
{
    public static function minifig(string $rebrickableId): string
    {
        return sprintf('https://cdn.rebrickable.com/media/sets/%s.jpg', rawurlencode(strtolower($rebrickableId)));
    }
}
