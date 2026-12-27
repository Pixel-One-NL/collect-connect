<?php

declare(strict_types=1);

namespace App\Filament\Resources\Orders\Tables;

use App\Domain\Bricqer\Jobs\ExportBricqerOrderJob;
use App\Domain\Bricqer\Jobs\SyncBricqerOrdersJob;
use App\Domain\Order\Actions\CancelOrderAction;
use App\Domain\Order\Actions\MarkOrderShippedAction;
use App\Domain\Order\Actions\RefundOrderAction;
use App\Domain\Order\Actions\ReleaseStockHoldAction;
use App\Filament\Resources\Orders\OrderResource;
use App\Mail\MailText;
use App\Models\Order;
use Closure;
use Filament\Actions\Action;
use Filament\Actions\ActionGroup;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\ValidationException;

class OrdersTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('number')->label('Bestelnummer')->searchable()->sortable()->copyable()
                    ->icon(fn (Order $record): ?string => OrderResource::attention($record) !== null ? 'heroicon-o-exclamation-triangle' : null)
                    ->iconColor('danger')
                    ->tooltip(fn (Order $record): ?string => OrderResource::attention($record)),
                TextColumn::make('created_at')->label('Besteld op')->dateTime('d-m-Y H:i', 'Europe/Amsterdam')->sortable(),
                TextColumn::make('name')->label('Klant')->searchable()->description(fn (Order $record): string => $record->email),
                TextColumn::make('email')->label('E-mailadres')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('total_cents')->label('Totaal')->money('EUR', divideBy: 100, locale: 'nl')->sortable(),
                self::status('payment_status', 'Betaling', OrderResource::PAYMENT_STATUSES),
                self::status('fulfilment_status', 'Verwerking', OrderResource::FULFILMENT_STATUSES),
                self::status('sync_status', 'Bricqer', OrderResource::SYNC_STATUSES)->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('payment_status')->label('Betaling')->options(OrderResource::PAYMENT_STATUSES),
                SelectFilter::make('fulfilment_status')->label('Verwerking')->options(OrderResource::FULFILMENT_STATUSES),
                Filter::make('attention')->label('Aandacht nodig')
                    ->query(fn (Builder $query): Builder => $query->whereNotNull('meta->attention')),
                Filter::make('stock_held')->label('Verzonden, nog niet verwerkt in Bricqer')
                    ->query(fn (Builder $query): Builder => $query->whereNotNull('shipped_at')->where('stock_held', true)),
            ])
            ->recordActions([
                ViewAction::make()->label('Bekijken'),
                ActionGroup::make([
                    self::ship(),
                    self::releaseHold(),
                    self::refund(),
                    self::cancel(),
                    Action::make('retry')->label('Export naar Bricqer opnieuw proberen')->icon('heroicon-o-arrow-path')->requiresConfirmation()
                        ->visible(fn (Order $record): bool => $record->sync_status === 'failed' && $record->paid_at !== null && $record->status !== 'cancelled')
                        ->action(fn (Order $record) => ExportBricqerOrderJob::dispatch($record->id)),
                    Action::make('reconcile')->label('Bricqer-status vernieuwen')->icon('heroicon-o-arrow-path')->requiresConfirmation()
                        ->visible(fn (Order $record): bool => $record->bricqer_order_id !== null || in_array($record->sync_status, ['ambiguous', 'submitting'], true))
                        ->action(fn (Order $record) => SyncBricqerOrdersJob::dispatch($record->id)),
                ]),
            ]);
    }

    private static function ship(): Action
    {
        return Action::make('ship')
            ->label('Markeer als verzonden')
            ->icon('heroicon-o-truck')
            ->modalDescription('De klant krijgt direct een e-mail dat de bestelling onderweg is.')
            ->modalSubmitActionLabel('Markeer als verzonden')
            // Orders in Bricqer get their shipping status from there.
            ->visible(fn (Order $record): bool => $record->refundableCents() > 0 && $record->shipped_at === null
                && $record->status !== 'cancelled' && $record->bricqer_order_id === null)
            ->schema([
                TextInput::make('tracking_code')->label('Track & trace-code')->maxLength(255),
                TextInput::make('tracking_url')->label('Track & trace-link')->url()->rule('url:http,https')->maxLength(255),
            ])
            ->action(fn (Action $action, Order $record, array $data) => self::attempt($action, 'Bestelling gemarkeerd als verzonden',
                fn () => app(MarkOrderShippedAction::class)->handle($record, $data['tracking_code'] ?? null, $data['tracking_url'] ?? null)));
    }

    private static function releaseHold(): Action
    {
        return Action::make('releaseHold')
            ->label('Verwerkt in Bricqer')
            ->icon('heroicon-o-archive-box-arrow-down')
            ->requiresConfirmation()
            ->modalHeading('Verwerkt in Bricqer?')
            ->modalDescription('Klik hier pas op nadat je deze bestelling zelf in Bricqer hebt ingevoerd en Bricqer de voorraad heeft afgeboekt. De webshop houdt de artikelen dan niet langer apart, zodat ze niet dubbel van de voorraad afgaan. Klik je te vroeg, dan kunnen artikelen opnieuw worden verkocht.')
            ->modalSubmitActionLabel('Ja, verwerkt in Bricqer')
            ->visible(fn (Order $record): bool => ReleaseStockHoldAction::allows($record))
            ->action(fn (Action $action, Order $record) => self::attempt($action, 'Reservering opgeheven',
                fn () => app(ReleaseStockHoldAction::class)->handle($record)));
    }

    private static function refund(): Action
    {
        return Action::make('refund')
            ->label('Terugbetalen')
            ->icon('heroicon-o-banknotes')
            ->color('danger')
            ->requiresConfirmation()
            ->modalHeading(fn (Order $record): string => 'Bestelling '.$record->number.' terugbetalen')
            ->modalDescription(fn (Order $record): string => 'Let op: dit is echt geld. Het bedrag wordt direct teruggestort naar de klant en dat kun je niet ongedaan maken. Nog terug te betalen: '
                .MailText::euro($record->refundableCents()).'. De voorraad verandert niet; annuleer de bestelling daarna als je haar niet verzendt.')
            ->modalSubmitActionLabel('Nu terugbetalen')
            ->visible(fn (Order $record): bool => $record->refundableCents() > 0)
            ->schema([
                TextInput::make('amount')->label('Bedrag in euro')->prefix('€')->numeric()->step(0.01)->required()
                    ->default(fn (Order $record): string => number_format($record->refundableCents() / 100, 2, '.', ''))
                    ->rule('decimal:0,2')
                    ->minValue(0.01)
                    ->maxValue(fn (Order $record): float => $record->refundableCents() / 100),
                Textarea::make('reason')->label('Reden')->required()->maxLength(255),
            ])
            ->action(fn (Action $action, Order $record, array $data) => self::attempt($action, 'Terugbetaling verwerkt',
                fn () => app(RefundOrderAction::class)->handle($record, (int) round((float) $data['amount'] * 100), $data['reason'])));
    }

    private static function cancel(): Action
    {
        return Action::make('cancel')
            ->label('Annuleren')
            ->icon('heroicon-o-x-circle')
            ->color('danger')
            ->requiresConfirmation()
            ->modalHeading('Bestelling annuleren?')
            ->modalDescription('De gereserveerde artikelen komen weer in de verkoop. De klant krijgt hiervan geen automatische e-mail. Heb je de bestelling al in Bricqer ingevoerd? Annuleer haar daar dan ook.')
            ->modalSubmitActionLabel('Bestelling annuleren')
            ->modalCancelActionLabel('Terug')
            ->visible(fn (Order $record): bool => CancelOrderAction::allows($record))
            ->action(fn (Action $action, Order $record) => self::attempt($action, 'Bestelling geannuleerd',
                fn () => app(CancelOrderAction::class)->handle($record)));
    }

    /** Runs a domain action and reports its outcome; a refusal keeps the modal open. */
    private static function attempt(Action $action, string $success, Closure $callback): void
    {
        try {
            $callback();
        } catch (ValidationException $exception) {
            Notification::make()->danger()->title('Niet gelukt')->body($exception->getMessage())->send();
            $action->halt();
        }

        Notification::make()->success()->title($success)->send();
    }

    /** @param array<string, string> $labels */
    private static function status(string $name, string $label, array $labels): TextColumn
    {
        return TextColumn::make($name)->label($label)->badge()->sortable()
            ->formatStateUsing(fn (string $state): string => $labels[$state] ?? $state)
            ->color(fn (string $state): string => OrderResource::statusColor($state));
    }
}
