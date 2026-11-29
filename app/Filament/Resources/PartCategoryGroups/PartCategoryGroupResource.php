<?php

declare(strict_types=1);

namespace App\Filament\Resources\PartCategoryGroups;

use App\Filament\Resources\PartCategoryGroups\Pages\CreatePartCategoryGroup;
use App\Filament\Resources\PartCategoryGroups\Pages\EditPartCategoryGroup;
use App\Filament\Resources\PartCategoryGroups\Pages\ListPartCategoryGroups;
use App\Filament\Resources\PartCategoryGroups\Schemas\PartCategoryGroupForm;
use App\Filament\Resources\PartCategoryGroups\Tables\PartCategoryGroupsTable;
use App\Models\PartCategoryGroup;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class PartCategoryGroupResource extends Resource
{
    protected static ?string $model = PartCategoryGroup::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    protected static ?string $navigationLabel = 'Categoriegroepen';

    protected static ?string $modelLabel = 'categoriegroep';

    protected static ?string $pluralModelLabel = 'categoriegroepen';

    public static function form(Schema $schema): Schema
    {
        return PartCategoryGroupForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return PartCategoryGroupsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            RelationManagers\CategoriesRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPartCategoryGroups::route('/'),
            'create' => CreatePartCategoryGroup::route('/create'),
            'edit' => EditPartCategoryGroup::route('/{record}/edit'),
        ];
    }
}
