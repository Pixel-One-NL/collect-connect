<?php

declare(strict_types=1);

namespace App\Filament\Resources\PartCategoryGroups\RelationManagers;

use Filament\Actions\AssociateAction;
use Filament\Actions\DissociateAction;
use Filament\Actions\DissociateBulkAction;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\TextInputColumn;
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
                TextInputColumn::make('menu_order')
                    ->label('Plek in menu')
                    ->type('number')
                    ->placeholder('Niet in menu')
                    ->rules(['nullable', 'integer', 'min:1', 'max:99'])
                    ->sortable(),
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
