<?php

declare(strict_types=1);

namespace App\Filament\Resources\Orders\Schemas;

use App\Domain\Payment\PaymentMethods;
use App\Filament\Resources\Orders\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class OrderInfolist
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            Section::make('Let op')
                ->icon('heroicon-o-exclamation-triangle')
                ->iconColor('danger')
                ->visible(fn (Order $record): bool => OrderResource::attention($record) !== null)
                ->schema([
                    TextEntry::make('attention')->hiddenLabel()->color('danger')->weight('bold')
                        ->state(fn (Order $record): ?string => OrderResource::attention($record)),
                ])
                ->columnSpanFull(),

            Section::make('Bestelling')->columns(3)->columnSpanFull()->schema([
                TextEntry::make('number')->label('Bestelnummer')->copyable(),
                TextEntry::make('created_at')->label('Besteld op')->dateTime('d-m-Y H:i', 'Europe/Amsterdam'),
                TextEntry::make('paid_at')->label('Betaald op')->dateTime('d-m-Y H:i', 'Europe/Amsterdam')->placeholder('Niet betaald'),
                self::status('payment_status', 'Betaling', OrderResource::PAYMENT_STATUSES),
                self::status('fulfilment_status', 'Verwerking', OrderResource::FULFILMENT_STATUSES),
                self::status('sync_status', 'Bricqer', OrderResource::SYNC_STATUSES),
                TextEntry::make('stock_held')->label('Voorraad gereserveerd')->formatStateUsing(fn (bool $state): string => $state ? 'Ja' : 'Nee'),
                TextEntry::make('bricqer_order_id')->label('Bricqer-bestelling')->placeholder('—'),
                TextEntry::make('sync_error')->label('Melding Bricqer')->color('danger')->visible(fn (Order $record): bool => filled($record->sync_error)),
                TextEntry::make('customer_note')->label('Opmerking van de klant')->placeholder('Geen')->columnSpanFull(),
            ]),

            RepeatableEntry::make('items')->label('Artikelen')->columns(5)->columnSpanFull()->schema([
                TextEntry::make('title')->label('Artikel')->columnSpan(2)
                    ->belowContent(fn (OrderItem $record): string => collect([$record->color_name, $record->lego_number])->filter()->implode(' · ')),
                TextEntry::make('quantity')->label('Aantal'),
                self::money('unit_price_cents', 'Prijs per stuk'),
                self::money('line_total', 'Totaal')->state(fn (OrderItem $record): int => $record->unit_price_cents * $record->quantity),
            ]),

            Section::make('Bedragen en betaling')->columns(3)->columnSpanFull()->schema([
                self::money('subtotal_cents', 'Subtotaal'),
                self::money('shipping_cents', 'Verzendkosten'),
                self::money('total_cents', 'Totaal incl. btw')->weight('bold'),
                self::money('refunded_cents', 'Terugbetaald'),
                TextEntry::make('payment_method')->label('Betaalmethode')
                    ->formatStateUsing(fn (string $state): string => PaymentMethods::label($state) ?? $state),
                TextEntry::make('payment_provider')->label('Betaalprovider')->placeholder('—'),
                TextEntry::make('payment_reference')->label('Betalingskenmerk')->copyable()->placeholder('—')->columnSpanFull(),
            ]),

            Section::make('Bezorgadres')->schema([
                TextEntry::make('shipping')->hiddenLabel()->listWithLineBreaks()->state(fn (Order $record): array => self::address([
                    'name' => $record->name, 'company' => $record->shipping_company, 'line1' => $record->shipping_line1,
                    'line2' => $record->shipping_line2, 'postal_code' => $record->shipping_postal_code,
                    'city' => $record->shipping_city, 'country_code' => $record->shipping_country_code,
                ])),
                TextEntry::make('email')->label('E-mailadres')->copyable(),
                TextEntry::make('phone')->label('Telefoon')->placeholder('—'),
            ]),

            Section::make('Factuuradres')->schema([
                TextEntry::make('billing')->hiddenLabel()->listWithLineBreaks()->placeholder('Gelijk aan bezorgadres')
                    ->state(fn (Order $record): array => self::address($record->billing_address ?? [])),
            ]),

            Section::make('Verzending')->columns(3)->columnSpanFull()->schema([
                TextEntry::make('shipping_method_name')->label('Verzendmethode'),
                TextEntry::make('shipped_at')->label('Verzonden op')->dateTime('d-m-Y H:i', 'Europe/Amsterdam')->placeholder('Nog niet verzonden'),
                TextEntry::make('tracking_code')->label('Track & trace')->copyable()->placeholder('—')
                    ->url(fn (Order $record): ?string => Str::isUrl((string) $record->tracking_url, ['http', 'https']) ? $record->tracking_url : null, true),
            ]),

            RepeatableEntry::make('withdrawals')->label('Herroepingen')->columns(4)->columnSpanFull()
                ->visible(fn (Order $record): bool => $record->withdrawals->isNotEmpty())
                ->schema([
                    TextEntry::make('reference')->label('Kenmerk')->copyable(),
                    TextEntry::make('submitted_at')->label('Ingediend op')->dateTime('d-m-Y H:i', 'Europe/Amsterdam'),
                    TextEntry::make('handled_at')->label('Afgehandeld op')->dateTime('d-m-Y H:i', 'Europe/Amsterdam')->placeholder('Nog niet'),
                    TextEntry::make('items')->label('Artikelen')->placeholder('Hele bestelling'),
                ]),
        ]);
    }

    /** @param array<string, string> $labels */
    private static function status(string $name, string $label, array $labels): TextEntry
    {
        return TextEntry::make($name)->label($label)->badge()
            ->formatStateUsing(fn (string $state): string => $labels[$state] ?? $state)
            ->color(fn (string $state): string => OrderResource::statusColor($state));
    }

    private static function money(string $name, string $label): TextEntry
    {
        return TextEntry::make($name)->label($label)->money('EUR', divideBy: 100, locale: 'nl');
    }

    /**
     * @param  array<string, mixed>  $address
     * @return list<string>
     */
    private static function address(array $address): array
    {
        return array_values(collect([
            $address['name'] ?? null,
            $address['company'] ?? null,
            $address['vat_number'] ?? null,
            ($address['line1'] ?? '').' '.($address['house_number'] ?? '').($address['house_addition'] ?? ''),
            $address['line2'] ?? null,
            ($address['postal_code'] ?? '').' '.($address['city'] ?? ''),
            $address['country_code'] ?? null,
        ])->map(fn (mixed $line): string => trim((string) $line))->filter()->all());
    }
}
