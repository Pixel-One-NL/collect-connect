<?php

declare(strict_types=1);

namespace App\Domain\Payment\Drivers;

use App\Domain\Payment\Contracts\PaymentGateway;
use App\Domain\Payment\PaymentInitiation;
use App\Domain\Payment\PaymentResult;
use App\Domain\Payment\PaymentStatus;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Manual driver: records a pending payment without capturing funds, to be
 * reconciled by hand. Has no payment page.
 */
class ManualPaymentGateway implements PaymentGateway
{
    public function name(): string
    {
        return 'manual';
    }

    public function initiate(Order $order): PaymentInitiation
    {
        return new PaymentInitiation(
            provider: $this->name(),
            reference: (string) Str::uuid(),
            redirectUrl: null,
        );
    }

    /**
     * No provider calls back into a manual flow; payments are reconciled by hand.
     */
    public function handleCallback(Request $request): PaymentResult
    {
        return new PaymentResult(
            provider: $this->name(),
            status: PaymentStatus::Pending,
            reference: $request->string('reference')->toString() ?: null,
            payload: $request->all(),
        );
    }
}
