<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Services\CartService;
use App\Services\NavigationMenu;
use App\Support\Seo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        // Inertia only looks at ASSET_URL when that is set, so open tabs would not notice a new build
        // and links in them would load page files that no longer exist.
        $manifest = public_path('build/manifest.json');

        return is_file($manifest) ? (hash_file('xxh128', $manifest) ?: null) : parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),

            // Also on partial reloads, so the canonical URL follows the filters.
            'head' => Inertia::always(fn (): array => app(Seo::class)->tags()),

            'shop' => fn (): array => [
                'name' => config('shop.name'),
                'contact' => config('shop.contact'),
                'company' => config('shop.company'),
                'sameDayCutoff' => config('shop.same_day_cutoff'),
                'freeShippingFrom' => config('shop.free_shipping_from'),
                'returnDays' => config('shop.return_days'),
                'paymentBadges' => array_column((array) config('payment.methods'), 'label'),
                'popularSearches' => config('shop.popular_searches'),
            ],

            'navigation' => fn (): array => app(NavigationMenu::class)->items(),

            'auth' => [
                'user' => $user
                    ? ['id' => $user->id, 'name' => $user->name, 'email' => $user->email]
                    : null,
            ],

            'accountCounts' => fn (): ?array => $user !== null && $request->routeIs('account', 'account.*') ? [
                'orders' => $user->orders()->count(),
                'addresses' => $user->addresses()->count(),
            ] : null,

            'flash' => [
                'status' => fn () => $request->session()->get('status'),
            ],

            'cart' => static function (): array {
                $items = app(CartService::class)->getItems()->all();

                return [
                    'items' => $items,
                    'total' => (float) array_sum(
                        array_map(fn (array $i): float => $i['price'] * $i['quantity'], $items),
                    ),
                ];
            },
        ];
    }
}
