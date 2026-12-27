<?php

declare(strict_types=1);

namespace App\Filament\Resources\ShippingMethods\Schemas;

use App\Domain\Shipping\Actions\SaveShippingMethodAction;
use App\Domain\Shipping\ShippingRateMapper;
use App\Models\ShippingMethod;
use Closure;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class ShippingMethodForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')->label('Naam')->required()->maxLength(255)->columnSpanFull(),
                Toggle::make('track_trace')->label('Track & trace'),
                Toggle::make('is_active')->label('Actief')->default(true)
                    ->helperText('Alleen actieve methoden zijn te kiezen in de checkout. Zet een methode uit in plaats van hem te verwijderen.'),
                Repeater::make('rates')
                    ->label('Tarieven')
                    ->helperText('De klant betaalt het tarief met het laagste maximumgewicht waar de bestelling in past. Is de bestelling zwaarder dan het hoogste maximum, dan is deze methode niet beschikbaar. Een tarief voor een los land gaat voor op dat van een Bricqer-zone.')
                    ->schema([
                        Select::make('country')->label('Land')->required()->searchable()
                            ->options(fn (?ShippingMethod $record): array => ShippingRateMapper::rateOptions($record)),
                        TextInput::make('weight_max')->label('Maximumgewicht')->suffix('gram')->required()->integer()->minValue(1)->maxValue(2147483647),
                        TextInput::make('price')->label('Prijs')->prefix('€')->required()->numeric()->minValue(0)->maxValue(9999)->step('0.01')->rule('decimal:0,2'),
                    ])
                    ->columns(3)
                    ->minItems(1)
                    ->reorderable(false)
                    ->addActionLabel('Tarief toevoegen')
                    ->rule(fn (): Closure => function (string $attribute, mixed $value, Closure $fail): void {
                        if (is_array($value) && ShippingRateMapper::hasDuplicates($value)) {
                            $fail('Elk maximumgewicht mag maar één keer per land voorkomen.');
                        }
                    })
                    ->columnSpanFull(),
                Section::make('Koppeling met Bricqer')
                    ->description('Alleen nodig om bestellingen automatisch naar Bricqer te sturen. Zonder deze gegevens werkt de methode gewoon in de webshop.')
                    ->schema([
                        TextInput::make('bricqer_id')->label('Bricqer-ID van de verzendmethode')->integer()->minValue(1)
                            ->helperText('Een zelf beheerde methode wordt niet overschreven door de import uit Bricqer, ook niet met een ID.')
                            ->rule(fn (?ShippingMethod $record): Closure => function (string $attribute, mixed $value, Closure $fail) use ($record): void {
                                $other = app(SaveShippingMethodAction::class)->conflictingMethod((int) $value, $record);
                                if ($other !== null) {
                                    $fail('Dit Bricqer-ID is al gekoppeld aan "'.$other->name.'".');
                                }
                            }),
                        Repeater::make('bricqer_countries')
                            ->label('Bricqer-landen')
                            ->helperText('Vul voor elk land met een eigen tarief het land-ID uit Bricqer in. Zonder dit ID kan een bestelling naar dat land niet worden verstuurd naar Bricqer. Landen in een Bricqer-zone houden hun ID uit de import.')
                            ->schema([
                                Select::make('country')->label('Land')->required()->searchable()->distinct()
                                    ->options(ShippingRateMapper::countryOptions(...)),
                                TextInput::make('id')->label('Land-ID in Bricqer')->required()->integer()->minValue(1),
                            ])
                            ->columns(2)
                            ->defaultItems(0)
                            ->reorderable(false)
                            ->addActionLabel('Land toevoegen'),
                    ])
                    ->collapsible()
                    ->columnSpanFull(),
            ]);
    }
}
