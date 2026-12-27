<?php

declare(strict_types=1);

namespace App\Filament\Resources\Withdrawals;

use App\Domain\Content\WithdrawalPeriod;
use App\Filament\Resources\Withdrawals\Pages\ManageWithdrawals;
use App\Models\Withdrawal;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class WithdrawalResource extends Resource
{
    protected static ?string $model = Withdrawal::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedArrowUturnLeft;

    protected static ?string $navigationLabel = 'Herroepingen';

    protected static ?string $modelLabel = 'herroeping';

    protected static ?string $pluralModelLabel = 'herroepingen';

    protected static ?string $recordTitleAttribute = 'reference';

    private const DATE_TIME = 'd-m-Y H:i';

    private const TIMEZONE = 'Europe/Amsterdam';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit(Model $record): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function canDeleteAny(): bool
    {
        return false;
    }

    public static function getNavigationBadge(): ?string
    {
        $open = Withdrawal::query()->whereNull('handled_at')->count();

        return $open === 0 ? null : (string) $open;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            TextEntry::make('reference')->label('Kenmerk')->copyable(),
            TextEntry::make('submitted_at')->label('Ontvangen')->dateTime('d-m-Y H:i:s', self::TIMEZONE),
            TextEntry::make('name')->label('Naam'),
            TextEntry::make('email')->label('E-mailadres')->copyable(),
            TextEntry::make('items')->label('Wat de klant herroept')->placeholder('De hele bestelling')->columnSpanFull()
                ->extraAttributes(['style' => 'white-space: pre-line']),
            TextEntry::make('order_number')->label('Opgegeven bestelnummer')->copyable(),
            TextEntry::make('period')->label('Controle')->badge()
                ->state(fn (Withdrawal $record): string => WithdrawalPeriod::for($record)->label())
                ->color(fn (Withdrawal $record): string => WithdrawalPeriod::for($record)->color()),
            TextEntry::make('order.created_at')->label('Besteld')->dateTime(self::DATE_TIME, self::TIMEZONE)->placeholder('Onbekend'),
            TextEntry::make('order.shipped_at')->label('Verzonden')->dateTime(self::DATE_TIME, self::TIMEZONE)->placeholder('Onbekend'),
            TextEntry::make('order.total_cents')->label('Bestelbedrag')->money('EUR', divideBy: 100, locale: 'nl')->placeholder('Onbekend'),
            TextEntry::make('order.refunded_cents')->label('Al terugbetaald')->money('EUR', divideBy: 100, locale: 'nl')->placeholder('Onbekend'),
            TextEntry::make('handled_at')->label('Afgehandeld')->dateTime(self::DATE_TIME, self::TIMEZONE)->placeholder('Nog niet'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('order'))
            ->defaultSort('submitted_at', 'desc')
            ->columns([
                TextColumn::make('submitted_at')->label('Ontvangen')->dateTime(self::DATE_TIME, self::TIMEZONE)->sortable(),
                TextColumn::make('name')->label('Naam')->searchable(),
                TextColumn::make('email')->label('E-mailadres')->searchable(),
                TextColumn::make('order_number')->label('Bestelnummer')->searchable()->copyable(),
                TextColumn::make('scope')->label('Omvang')->state(fn (Withdrawal $record): string => $record->items === null ? 'Hele bestelling' : 'Deel'),
                TextColumn::make('period')->label('Controle')->badge()
                    ->state(fn (Withdrawal $record): string => WithdrawalPeriod::for($record)->label())
                    ->color(fn (Withdrawal $record): string => WithdrawalPeriod::for($record)->color()),
                TextColumn::make('handled_at')->label('Afgehandeld')->dateTime(self::DATE_TIME, self::TIMEZONE)->placeholder('Nog niet')->sortable(),
                TextColumn::make('reference')->label('Kenmerk')->searchable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                TernaryFilter::make('handled_at')->label('Afgehandeld')->nullable(),
            ])
            ->recordActions([
                ViewAction::make(),
                Action::make('handle')
                    ->label('Afgehandeld')
                    ->icon(Heroicon::OutlinedCheck)
                    ->requiresConfirmation()
                    ->modalHeading('Herroeping afgehandeld?')
                    ->modalDescription('Doe dit als de artikelen terug zijn en het geld is terugbetaald. Deze knop betaalt zelf niets terug.')
                    ->visible(fn (Withdrawal $record): bool => $record->handled_at === null)
                    ->action(fn (Withdrawal $record) => $record->update(['handled_at' => now()])),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageWithdrawals::route('/')];
    }
}
