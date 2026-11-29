<?php

declare(strict_types=1);

namespace App\Filament\Resources\ArticleCategories\Tables;

use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class ArticleCategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->reorderable('sort_order')
            ->columns([
                TextColumn::make('name')->label('Naam')->searchable(),
                TextColumn::make('slug'),
                TextColumn::make('articles_count')->label('Artikelen')->counts('articles'),
            ])
            ->recordActions([
                EditAction::make(),
            ]);
    }
}
