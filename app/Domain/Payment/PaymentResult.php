<?php

declare(strict_types=1);

namespace App\Domain\Payment;

final class PaymentResult
{
    /**
     * @param  array<string, mixed>  $payload  Raw provider payload, for auditing.
     * @param  string|null  $paymentIntentId  Provider id of the captured payment, needed for refunds.
     */
    public function __construct(
        public string $provider,
        public PaymentStatus $status,
        public ?string $reference = null,
        public array $payload = [],
        public ?string $paymentIntentId = null,
    ) {}

    public function isPaid(): bool
    {
        return $this->status === PaymentStatus::Paid;
    }
}
