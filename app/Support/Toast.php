<?php

declare(strict_types=1);

namespace App\Support;

use Inertia\Inertia;

/**
 * Flashes a one-time toast notification to the next Inertia response.
 * Rendered globally by `resources/js/components/UI/Toaster.tsx`.
 */
class Toast
{
    /**
     * @param  array{label: string, href: string}|null  $action
     * @param  'cart'|null  $place  `cart` hangs the message under the cart button in the header, except on phones
     */
    public static function success(string $message, ?string $title = null, ?array $action = null, ?string $place = null): void
    {
        self::flash('success', $message, $title, $action, $place);
    }

    /**
     * @param  array{label: string, href: string}|null  $action
     * @param  'cart'|null  $place  `cart` hangs the message under the cart button in the header, except on phones
     */
    public static function error(string $message, ?string $title = null, ?array $action = null, ?string $place = null): void
    {
        self::flash('error', $message, $title, $action, $place);
    }

    /**
     * @param  array{label: string, href: string}|null  $action
     */
    public static function info(string $message, ?string $title = null, ?array $action = null): void
    {
        self::flash('info', $message, $title, $action);
    }

    /**
     * Confirms an addition to the cart. Hangs under the cart button in the header, except on phones.
     */
    public static function addedToCart(string $message): void
    {
        self::flash('success', $message, 'Toegevoegd aan je mandje', ['label' => 'Bekijk mandje', 'href' => route('cart.show', absolute: false)], 'cart');
    }

    /**
     * @param  'success'|'error'|'info'  $type
     * @param  array{label: string, href: string}|null  $action
     * @param  'cart'|null  $place
     */
    protected static function flash(string $type, string $message, ?string $title, ?array $action, ?string $place = null): void
    {
        Inertia::flash('toast', array_filter([
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'action' => $action,
            'place' => $place,
        ], fn (mixed $value): bool => $value !== null));
    }
}
