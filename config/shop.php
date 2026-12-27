<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Storefront details
    |--------------------------------------------------------------------------
    |
    | Copy shown across the storefront (top bar, footer, checkout, customer
    | service). Values left null are hidden in the UI instead of rendering a
    | placeholder.
    |
    */

    'name' => env('SHOP_NAME', 'Collect2Connect'),

    'contact' => [
        'email' => env('SHOP_CONTACT_EMAIL'),
        'phone' => env('SHOP_CONTACT_PHONE'),
        'opening_hours' => env('SHOP_OPENING_HOURS'),
        'address' => env('SHOP_ADDRESS'),
        // Where customers send returns; defaults to the visiting address.
        'return_address' => env('SHOP_RETURN_ADDRESS') ?: env('SHOP_ADDRESS'),
    ],

    'company' => [
        // Name registered with the KvK, used in the legal pages.
        'legal_name' => env('SHOP_LEGAL_NAME'),
        'coc_number' => env('SHOP_COC_NUMBER'),
        'vat_number' => env('SHOP_VAT_NUMBER'),
    ],

    /*
    | Orders placed before this time (Europe/Amsterdam, HH:MM) ship the same
    | working day. Null hides the promise.
    */
    'same_day_cutoff' => env('SHOP_SAME_DAY_CUTOFF'),

    /*
    | Subtotal in cents from which shipping is free. Null disables free shipping.
    */
    'free_shipping_from' => env('SHOP_FREE_SHIPPING_FROM') !== null
        ? (int) env('SHOP_FREE_SHIPPING_FROM')
        : null,

    // Withdrawal period in days. Consumers are entitled to at least 14.
    'return_days' => max(14, (int) env('SHOP_RETURN_DAYS', 14)),

    'popular_searches' => ['3024 plate 1x1', '3070 tile', 'cheese slope', 'minifiguur hoofd'],
];
