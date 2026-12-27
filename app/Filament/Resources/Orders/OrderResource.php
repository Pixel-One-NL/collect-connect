<?php

declare(strict_types=1);

namespace App\Filament\Resources\Orders;

use App\Filament\Resources\Orders\Pages\ManageOrders;
use App\Filament\Resources\Orders\Schemas\OrderInfolist;
use App\Filament\Resources\Orders\Tables\OrdersTable;
use App\Models\Order;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Auth\Access\Response;

class OrderResource extends Resource
{
    public const array PAYMENT_STATUSES = [
        'pending' => 'Open',
        'paid' => 'Betaald',
        'failed' => 'Mislukt',
        'cancelled' => 'Geannuleerd',
        'partially_refunded' => 'Deels terugbetaald',
        'refunded' => 'Terugbetaald',
    ];

    public const array FULFILMENT_STATUSES = [
        'unfulfilled' => 'Te verwerken',
        'processing' => 'In behandeling',
        'packed' => 'Ingepakt',
        'shipped' => 'Verzonden',
        'completed' => 'Afgerond',
        'delivered' => 'Bezorgd',
        'cancelled' => 'Geannuleerd',
        'requires_attention' => 'Aandacht nodig',
    ];

    public const array SYNC_STATUSES = [
        'not_requested' => 'Niet van toepassing',
        'disabled' => 'Export uit',
        'pending' => 'In wachtrij',
        'submitting' => 'Wordt verstuurd',
        'ambiguous' => 'Onzeker',
        'exported' => 'Geëxporteerd',
        'synced' => 'Gesynchroniseerd',
        'failed' => 'Mislukt',
    ];

    protected static ?string $model = Order::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShoppingBag;

    protected static ?string $navigationLabel = 'Bestellingen';

    protected static ?string $modelLabel = 'bestelling';

    protected static ?string $pluralModelLabel = 'bestellingen';

    protected static ?string $recordTitleAttribute = 'number';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit(\Illuminate\Database\Eloquent\Model $record): bool
    {
        return false;
    }

    public static function canDelete(\Illuminate\Database\Eloquent\Model $record): bool
    {
        return false;
    }

    /** OrderPolicy::view() is about customers and their own orders; the panel only admits administrators. */
    public static function getViewAuthorizationResponse(\Illuminate\Database\Eloquent\Model $record): Response
    {
        return Response::allow();
    }

    public static function infolist(Schema $schema): Schema
    {
        return OrderInfolist::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return OrdersTable::configure($table);
    }

    public static function statusColor(?string $status): string
    {
        return match ($status) {
            'paid', 'shipped', 'completed', 'delivered', 'synced' => 'success',
            'failed', 'requires_attention', 'ambiguous' => 'danger',
            'pending', 'unfulfilled', 'partially_refunded' => 'warning',
            'processing', 'packed', 'submitting', 'exported' => 'info',
            default => 'gray',
        };
    }

    /** The reason someone must look at this order, or null. */
    public static function attention(Order $order): ?string
    {
        $attention = data_get($order->meta, 'attention');

        return match (true) {
            blank($attention) || $attention === false => null,
            is_array($attention) => collect($attention)->flatten()->filter(fn (mixed $value): bool => is_scalar($value))->implode(' '),
            $attention === true => 'Controleer deze bestelling.',
            default => (string) $attention,
        };
    }

    public static function getPages(): array
    {
        return ['index' => ManageOrders::route('/')];
    }
}
