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

Schedule::command('bricqer:import-weights')
    // Products cannot be ordered until their weight is known.
    ->dailyAt('04:00')
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();

Schedule::command('rebrickable:import-entity')
    ->weeklyOn(0, '03:00')
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();

Schedule::command('orders:release-unpaid-stock')
    ->everyTenMinutes()
    ->withoutOverlapping()
    ->onOneServer();

Schedule::command('bricqer:sync-orders')->everyFiveMinutes()->withoutOverlapping()->onOneServer();
Schedule::command('stock:notify-restocked')->everyFiveMinutes()->withoutOverlapping()->onOneServer();
