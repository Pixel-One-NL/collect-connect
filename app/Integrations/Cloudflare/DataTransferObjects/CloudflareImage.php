<?php

declare(strict_types=1);

namespace App\Integrations\Cloudflare\DataTransferObjects;

use Spatie\LaravelData\Attributes\MapInputName;
use Spatie\LaravelData\Data;

class CloudflareImage extends Data
{
    /**
     * @param  array<string, mixed>  $metadata  Sent as "metadata", but returned as "meta".
     */
    public function __construct(
        public string $id,
        #[MapInputName('meta')]
        public array $metadata = [],
    ) {}
}
