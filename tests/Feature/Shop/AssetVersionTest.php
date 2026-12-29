<?php

declare(strict_types=1);

namespace Tests\Feature\Shop;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class AssetVersionTest extends TestCase
{
    public function test_a_new_build_changes_the_asset_version_when_an_asset_url_is_set(): void
    {
        $publicPath = storage_path('framework/testing/asset-version');
        File::ensureDirectoryExists($publicPath.'/build');
        $this->app->usePublicPath($publicPath);
        config(['app.asset_url' => 'https://example.com']);
        $middleware = app(HandleInertiaRequests::class);

        try {
            File::put($publicPath.'/build/manifest.json', '{"build":1}');
            $before = $middleware->version(Request::create('/'));
            File::put($publicPath.'/build/manifest.json', '{"build":2}');

            $this->assertNotNull($before);
            $this->assertNotSame($before, $middleware->version(Request::create('/')));
        } finally {
            File::deleteDirectory($publicPath);
        }
    }
}
