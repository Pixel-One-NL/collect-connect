<?php

declare(strict_types=1);

namespace App\Domain\Order\Actions;

use App\Models\Order;
use LogicException;

class MarkOrderShippedAction
{
    /** Mark a paid order as shipped once and mail the customer. */
    public function handle(Order $order, ?string $trackingCode = null, ?string $trackingUrl = null): Order
    {
        throw new LogicException('Not implemented.');
    }
}
