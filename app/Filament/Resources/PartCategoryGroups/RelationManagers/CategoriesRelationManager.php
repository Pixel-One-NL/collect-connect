<?php

declare(strict_types=1);

namespace App\Filament\Resources\PartCategoryGroups\RelationManagers;

use Filament\Actions\AssociateAction;
use Filament\Actions\DissociateAction;
use Filament\Actions\DissociateBulkAction;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

/**
 * Assign Rebrickable part categories to a storefront group.
 */
class CategoriesRelationManager extends RelationManager
{
    protected static string $relationship = 'categories';

    protected static ?string $title = 'Categorieën';

    protected static ?string $inverseRelationship = 'group';

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('name')
            ->columns([
                TextColumn::make('name')->label('Categorie')->searchable()->sortable(),
                TextColumn::make('parts_count')->label('Onderdelen')->counts('parts'),
            ])
            ->headerActions([
                AssociateAction::make()->label('Categorie toevoegen')->multiple()->preloadRecordSelect(),
            ])
            ->recordActions([
                DissociateAction::make()->label('Verwijderen'),
            ])
            ->toolbarActions([
                DissociateBulkAction::make(),
            ]);
    }
}
