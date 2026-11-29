<?php

declare(strict_types=1);

namespace App\Filament\Resources\PartCategoryGroups\Pages;

use App\Filament\Resources\PartCategoryGroups\PartCategoryGroupResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListPartCategoryGroups extends ListRecords
{
    protected static string $resource = PartCategoryGroupResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
