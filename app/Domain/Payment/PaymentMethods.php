<?php

declare(strict_types=1);

namespace App\Domain\Payment;

/**
 * Reads the payment methods from config/payment.php.
 */
final class PaymentMethods
{
    /**
     * @return list<array{id: string, label: string}>
     */
    public static function forCountry(string $country): array
    {
        return array_values(array_map(
            fn (array $method): array => ['id' => $method['id'], 'label' => $method['label']],
            array_filter(
                self::all(),
                fn (array $method): bool => $method['countries'] === null || in_array(strtoupper($country), $method['countries'], true),
            ),
        ));
    }

    /** Falls back to the raw id for orders placed with a method that was removed since. */
    public static function label(?string $id): ?string
    {
        return array_column(self::all(), 'label', 'id')[$id ?? ''] ?? $id;
    }

    /**
     * @return list<array{id: string, label: string, countries: list<string>|null}>
     */
    private static function all(): array
    {
        return config('payment.methods', []);
    }
}
