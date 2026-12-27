<?php

declare(strict_types=1);

namespace App\Filament\Resources\NewsletterSubscribers\Tables;

use App\Models\NewsletterSubscriber;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Symfony\Component\HttpFoundation\StreamedResponse;

class NewsletterSubscribersTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('email')->label('E-mailadres')->searchable()->copyable(),
                TextColumn::make('source')->label('Bron')->badge(),
                TextColumn::make('created_at')->label('Aangemeld')->dateTime('d-m-Y H:i')->sortable(),
                TextColumn::make('unsubscribed_at')->label('Afgemeld')->dateTime('d-m-Y')->placeholder('—'),
                TextColumn::make('unsubscribe_url')
                    ->label('Afmeldlink')
                    ->state(fn (NewsletterSubscriber $record): string => $record->unsubscribeUrl())
                    ->limit(30)
                    ->copyable()
                    ->copyMessage('Afmeldlink gekopieerd'),
            ])
            ->filters([
                TernaryFilter::make('active')
                    ->label('Actief')
                    ->default(true)
                    ->queries(
                        true: fn (Builder $query) => $query->whereNull('unsubscribed_at'),
                        false: fn (Builder $query) => $query->whereNotNull('unsubscribed_at'),
                    ),
            ])
            ->headerActions([
                Action::make('export')
                    ->label('Exporteer CSV')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->action(fn (): StreamedResponse => self::export()),
            ])
            ->recordActions([
                EditAction::make(),
            ]);
    }

    /**
     * Active subscribers as CSV for importing into a mailing tool.
     */
    public static function export(): StreamedResponse
    {
        return response()->streamDownload(function (): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }
            fputcsv($handle, ['email', 'source', 'subscribed_at', 'unsubscribe_url']);
            NewsletterSubscriber::query()->whereNull('unsubscribed_at')->orderBy('id')->each(function (NewsletterSubscriber $subscriber) use ($handle): void {
                fputcsv($handle, array_map(self::csvSafe(...), [$subscriber->email, (string) $subscriber->source, (string) $subscriber->created_at?->toDateTimeString(), $subscriber->unsubscribeUrl()]));
            });
            fclose($handle);
        }, 'nieuwsbrief-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    /**
     * Neutralises spreadsheet formulas: a cell starting with = + - @ (or a tab / CR)
     * would run as a formula when the export is opened in Excel or Sheets.
     */
    public static function csvSafe(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'".$value : $value;
    }
}
