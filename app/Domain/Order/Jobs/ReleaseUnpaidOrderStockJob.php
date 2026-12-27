<?php

declare(strict_types=1);

namespace App\Domain\Order\Jobs;

use App\Domain\Order\Actions\ReleaseUnpaidOrderAction;
use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Throwable;

class ReleaseUnpaidOrderStockJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    /**
     * An order whose payment state cannot be confirmed keeps its stock and is
     * tried again on the next run.
     *
     * @return array{released: int}
     */
    public function handle(): array
    {
        $ttl = max(1, (int) config('orders.reservation_ttl_minutes', 60));
        $cutoff = now()->subMinutes($ttl);
        $released = 0;

        Order::query()
            ->where('status', 'pending_payment')
            ->whereNotNull('stock_reserved_at')
            ->where('stock_reserved_at', '<=', $cutoff)
            ->orderBy('id')
            ->chunkById(50, function ($orders) use (&$released): void {
                foreach ($orders as $order) {
                    try {
                        $released += (int) app(ReleaseUnpaidOrderAction::class)->handle($order, 'unpaid_reservation_expired');
                    } catch (Throwable $exception) {
                        report($exception);
                    }
                }
            });

        return ['released' => $released];
    }
}
