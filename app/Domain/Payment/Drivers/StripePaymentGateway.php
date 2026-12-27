<?php

declare(strict_types=1);

namespace App\Domain\Payment\Drivers;

use App\Domain\Payment\Contracts\PaymentGateway;
use App\Domain\Payment\PaymentInitiation;
use App\Domain\Payment\PaymentResult;
use App\Models\Order;
use Illuminate\Http\Request;
use LogicException;
use Stripe\StripeClient;

class StripePaymentGateway implements PaymentGateway
{
    public function __construct(private StripeClient $stripe) {}

    public function name(): string
    {
        return 'stripe';
    }

    public function initiate(Order $order): PaymentInitiation
    {
        throw new LogicException('Not implemented.');
    }

    public function handleCallback(Request $request): PaymentResult
    {
        throw new LogicException('Not implemented.');
    }
}
