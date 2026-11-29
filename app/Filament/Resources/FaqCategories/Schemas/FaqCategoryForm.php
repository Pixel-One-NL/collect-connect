<?php

declare(strict_types=1);

namespace App\Filament\Resources\FaqCategories\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class FaqCategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label('Naam')
                    ->required()
                    ->maxLength(100)
                    ->live(onBlur: true)
                    ->afterStateUpdated(fn (Set $set, ?string $state) => $set('slug', Str::slug($state ?? ''))),
                TextInput::make('slug')->required()->alphaDash()->unique(ignoreRecord: true)->maxLength(100),
                TextInput::make('description')->label('Korte omschrijving')->maxLength(255)->columnSpanFull(),
                TextInput::make('sort_order')->label('Volgorde')->numeric()->minValue(0)->default(0)->required(),
            ]);
    }
}
