<?php

declare(strict_types=1);

use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\StripeWebhookController;
use Illuminate\Support\Facades\Route;

Route::get('/search', SearchController::class)
    ->middleware('throttle:api-search')
    ->name('api.search');

// Authenticated by the Stripe signature.
Route::post('/stripe/webhook', StripeWebhookController::class)->name('api.stripe.webhook');
