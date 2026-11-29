<?php

declare(strict_types=1);

namespace App\Filament\Resources\Faqs\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class FaqsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->reorderable('sort_order')
            ->columns([
                TextColumn::make('question')->label('Vraag')->searchable()->wrap(),
                TextColumn::make('category.name')->label('Onderwerp')->sortable(),
                IconColumn::make('is_featured')->label('Homepage')->boolean(),
                IconColumn::make('is_published')->label('Gepubliceerd')->boolean(),
            ])
            ->filters([
                SelectFilter::make('faq_category_id')->label('Onderwerp')->relationship('category', 'name'),
                TernaryFilter::make('is_featured')->label('Homepage'),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
