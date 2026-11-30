<?php

declare(strict_types=1);

namespace App\Domain\Rebrickable\Mappers\Imports;

use App\Domain\Rebrickable\Mappers\BaseImportMapper;

class ElementImportMapper extends BaseImportMapper
{
    protected array $mapping = [
        'element_id' => 'element_id',
        'part_num' => 'part_id',
        'color_id' => 'color_id',
        'design_id' => 'design_id',
    ];

    protected array $defaults = [
        'design_id' => null,
    ];

    protected string|array $uniqueKey = 'element_id';
}
