<?php

declare(strict_types=1);

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('bricqer:sync')
    ->everyThirtyMinutes()
    ->withoutOverlapping(expiresAt: 60)
    ->onOneServer()
    ->runInBackground();

// Weights, definition ids and images. Products cannot be ordered until their weight is known.
Schedule::command('part:import-color-images --full')
    ->dailyAt('04:00')
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();

// Falls back to the BrickLink picture for minifigs without a Bricqer one.
Schedule::command('minifig:import-images --only-products')
    ->dailyAt('05:30')
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();

Schedule::command('rebrickable:import-entity')
    ->weeklyOn(0, '03:00')
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();

// After the weekly import above: stock is matched on BrickLink numbers.
Schedule::command('part:import-bricklink-ids')->weeklyOn(0, '05:00')->withoutOverlapping()->onOneServer();
Schedule::command('minifig:import-bricklink-ids')->weeklyOn(0, '05:00')->withoutOverlapping()->onOneServer();

Schedule::command('orders:release-unpaid-stock')
    ->everyTenMinutes()
    ->withoutOverlapping()
    ->onOneServer();

Schedule::command('bricqer:sync-orders')->everyFiveMinutes()->withoutOverlapping()->onOneServer();
Schedule::command('stock:notify-restocked')->everyFiveMinutes()->withoutOverlapping()->onOneServer();
