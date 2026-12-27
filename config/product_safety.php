<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Product safety (GPSR, Regulation (EU) 2023/988, article 19)
    |--------------------------------------------------------------------------
    |
    | Shown on every product page. Address and e-mail as published by LEGO:
    | https://www.lego.com/en-us/aboutus/lego-group/contact/locations
    | https://www.lego.com/en-us/legal/notices-and-policies/compliance
    |
    */

    'manufacturer' => [
        'name' => 'LEGO System A/S',
        'address' => 'Aastvej 1, 7190 Billund, Denemarken',
        'email' => 'product.compliance@LEGO.com',
    ],

    // Warnings that apply to the products, e.g. about age or small parts. Null hides the warning.
    'warning' => env('PRODUCT_SAFETY_WARNING'),
];
