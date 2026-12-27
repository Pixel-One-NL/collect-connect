<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Models\Order;
use LogicException;

class RefundOrderAction
{
    /**
     * Refund (part of) a paid order through its payment provider.
     *
     * @throws \Illuminate\Validation\ValidationException when the amount cannot be refunded
     */
    public function handle(Order $order, int $amountCents, string $reason): Order
    {
        throw new LogicException('Not implemented.');
    }
}
