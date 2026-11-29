<?php

declare(strict_types=1);

namespace App\Filament\Resources\PartCategoryGroups\Pages;

use App\Filament\Resources\PartCategoryGroups\PartCategoryGroupResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditPartCategoryGroup extends EditRecord
{
    protected static string $resource = PartCategoryGroupResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
