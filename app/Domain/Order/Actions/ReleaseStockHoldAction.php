<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Domain\Product\Services\StockService;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Hands the stock of a manually processed order over to Bricqer.
 *
 * Bricqer deducts the items itself, so the local hold has to go. The local copy
 * of the Bricqer stock still predates that deduction; lowering it by the same
 * quantity keeps the sellable stock unchanged until the next inventory sync.
 */
class ReleaseStockHoldAction
{
    /** Exported orders are left to the inventory sync, which clears their hold itself. */
    public static function allows(Order $order): bool
    {
        return $order->paid_at !== null
            && $order->status !== 'cancelled'
            && $order->stock_held
            && $order->bricqer_order_id === null
            && ! in_array($order->sync_status, ['pending', 'submitting', 'ambiguous'], true);
    }

    /**
     * @throws ValidationException when the order has no hold to release or a stock sync is running
     */
    public function handle(Order $order): Order
    {
        // A running sync may hold a snapshot from before Bricqer deducted this order.
        $lock = Cache::lock(StockService::INTEGRATION_LOCK, 60);
        if (! $lock->get()) {
            throw ValidationException::withMessages(['order' => 'Er loopt nu een synchronisatie met Bricqer. Probeer het over een paar minuten opnieuw.']);
        }

        try {
            return DB::transaction(fn (): Order => $this->release($order), 3);
        } finally {
            $lock->release();
        }
    }

    private function release(Order $order): Order
    {
        /** @var Order $locked */
        $locked = Order::query()->lockForUpdate()->findOrFail($order->id);
        if (! self::allows($locked)) {
            throw ValidationException::withMessages(['order' => 'Voor deze bestelling is geen voorraad meer gereserveerd of de export naar Bricqer loopt nog.']);
        }

        foreach ($locked->items()->orderBy('product_id')->get() as $item) {
            $product = Product::query()->lockForUpdate()->find($item->product_id);
            if ($product?->bricqer_stock === null) {
                continue;
            }
            $allocated = array_column($item->source_allocations ?? [], 'quantity', 'definition_id');
            $product->forceFill([
                'bricqer_stock' => max(0, $product->bricqer_stock - $item->quantity),
                'source_definitions' => $product->source_definitions === null ? null : array_map(fn (array $definition): array => [
                    ...$definition,
                    'quantity' => max(0, (int) $definition['quantity'] - (int) ($allocated[$definition['definition_id']] ?? 0)),
                ], $product->source_definitions),
            ])->save();
        }

        $locked->forceFill([
            'stock_held' => false,
            // Processed by hand, so a failed export must not be retried.
            'sync_status' => 'disabled',
            'sync_error' => null,
            'meta' => [...($locked->meta ?? []), 'stock_hold_released_at' => now()->toIso8601String()],
        ])->save();

        return $locked;
    }
}
