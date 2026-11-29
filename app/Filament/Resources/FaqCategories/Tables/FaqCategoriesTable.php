<?php

declare(strict_types=1);

namespace App\Filament\Resources\FaqCategories\Tables;

use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class FaqCategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->reorderable('sort_order')
            ->columns([
                TextColumn::make('name')->label('Naam')->searchable(),
                TextColumn::make('slug'),
                TextColumn::make('faqs_count')->label('Vragen')->counts('faqs'),
            ])
            ->recordActions([
                EditAction::make(),
            ]);
    }
}
