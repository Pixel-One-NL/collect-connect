<?php

declare(strict_types=1);

use App\Domain\Payment\Drivers\ManualPaymentGateway;
use App\Domain\Payment\Drivers\StripePaymentGateway;
use App\Domain\Payment\Drivers\TestingPaymentGateway;

return [
    /*
    |--------------------------------------------------------------------------
    | Default payment driver
    |--------------------------------------------------------------------------
    |
    | Local defaults to the "testing" driver (an in-app payment simulator).
    | Everywhere else the default is "stripe", which refuses to start without
    | a key. Setting PAYMENT_DRIVER explicitly always wins.
    |
    | Note: PHPUnit pins the "manual" driver in phpunit.xml. The driver named
    | "testing" and the "testing" environment are separate things that happen
    | to share a word.
    |
    */
    'default' => env('PAYMENT_DRIVER')
        ?: (env('APP_ENV', 'production') === 'local' ? 'testing' : 'stripe'),

    /*
    |--------------------------------------------------------------------------
    | Drivers
    |--------------------------------------------------------------------------
    |
    | Map a driver name to a class implementing App\Domain\Payment\Contracts\
    | PaymentGateway. Adding a provider means adding a class plus a line here.
    |
    */
    'drivers' => [
        'manual' => ManualPaymentGateway::class,
        'stripe' => StripePaymentGateway::class,
        'testing' => TestingPaymentGateway::class,
    ],

    /*
    |--------------------------------------------------------------------------
    | Payment methods
    |--------------------------------------------------------------------------
    |
    | Single source for the checkout options and the badges in the footer. The
    | id is the Stripe payment method type; null countries means everywhere.
    |
    */
    'methods' => [
        ['id' => 'ideal', 'label' => 'iDEAL', 'countries' => ['NL']],
        ['id' => 'bancontact', 'label' => 'Bancontact', 'countries' => ['BE']],
        ['id' => 'card', 'label' => 'Creditcard', 'countries' => null],
    ],

    'currency' => 'eur',

    /*
    | Lifetime of a Stripe Checkout Session. Stripe allows 30 minutes to 24
    | hours; keep it below orders.reservation_ttl_minutes so nobody can pay
    | for stock that was already released.
    */
    'session_minutes' => 45,

    /*
    |--------------------------------------------------------------------------
    | Payment simulator environments
    |--------------------------------------------------------------------------
    |
    | Environments where the fake payment page (routes + controller) is allowed
    | to exist. Production must never appear here; TestingPaymentGateway also
    | refuses to boot there regardless of this list.
    |
    */
    'simulator_environments' => ['local', 'testing'],
];
