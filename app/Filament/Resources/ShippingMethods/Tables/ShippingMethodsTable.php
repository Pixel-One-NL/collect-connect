<?php

declare(strict_types=1);

namespace App\Filament\Resources\ShippingMethods\Tables;

use App\Models\ShippingMethod;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class ShippingMethodsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('is_active', 'desc')
            ->columns([
                TextColumn::make('name')->label('Naam')->searchable()->sortable(),
                TextColumn::make('zones')->label('Landen')->badge()
                    ->state(fn (ShippingMethod $record): array => array_values(array_unique(array_column($record->rate_bands ?? [], 'shipping_code')))),
                TextColumn::make('price_cents')->label('Vanaf')->money('EUR', divideBy: 100)->sortable(),
                IconColumn::make('track_trace')->label('Track & trace')->boolean(),
                IconColumn::make('is_active')->label('Actief')->boolean()->sortable(),
                TextColumn::make('bricqer_id')->label('Bricqer-ID')->placeholder('Niet gekoppeld'),
            ])
            ->filters([
                TernaryFilter::make('is_active')->label('Actief'),
            ])
            ->recordActions([
                EditAction::make(),
            ]);
    }
}
