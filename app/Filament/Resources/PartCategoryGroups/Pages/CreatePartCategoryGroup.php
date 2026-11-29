<?php

declare(strict_types=1);

namespace App\Filament\Resources\PartCategoryGroups\Pages;

use App\Filament\Resources\PartCategoryGroups\PartCategoryGroupResource;
use Filament\Resources\Pages\CreateRecord;

class CreatePartCategoryGroup extends CreateRecord
{
    protected static string $resource = PartCategoryGroupResource::class;
}
