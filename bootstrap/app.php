<?php

declare(strict_types=1);

use App\Domain\Rebrickable\Providers\RebrickableServiceProvider;
use App\Http\Middleware\HandleInertiaRequests;
use App\Integrations\Bricqer\BricqerServiceProvider;
use App\Integrations\Cloudflare\CloudflareServiceProvider;
use App\Integrations\Rebrickable\RebrickableServiceProvider as RebrickableIntegrationServiceProvider;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Sentry\Laravel\Integration as SentryIntegration;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
        // Mailing tools append these to links, which must not break signed unsubscribe URLs.
        $middleware->validateSignatures(except: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']);

        $middleware->web(append: [
            HandleInertiaRequests::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        SentryIntegration::handles($exceptions);
    })
    ->withProviders([
        RebrickableServiceProvider::class,
        RebrickableIntegrationServiceProvider::class,
        BricqerServiceProvider::class,
        CloudflareServiceProvider::class,
    ])
    ->withCommands([
        app_path('Domain/Bricqer/Commands'),
        app_path('Domain/Image/Commands'),
        app_path('Domain/Rebrickable/Commands'),
        app_path('Domain/Minifig/Commands'),
        app_path('Domain/Part/Commands'),
        app_path('Domain/Product/Commands'),
        app_path('Domain/Color/Commands'),
        app_path('Domain/Order/Commands'),
    ])
    ->create();
