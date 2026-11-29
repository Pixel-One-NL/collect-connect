<?php

declare(strict_types=1);

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Http\Resources\Order\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Response;

class OverviewController extends Controller
{
    private const RECENT_ORDERS = 5;

    /**
     * Account dashboard: the order still on its way, the default address and recent orders.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user() ?? abort(401);

        $openOrder = $user->orders()
            ->where(fn ($query) => $query->where('payment_status', 'paid')->orWhere('status', 'paid'))
            ->where(fn ($query) => $query->whereNull('fulfilment_status')->orWhere('fulfilment_status', '!=', 'delivered'))
            ->whereNotIn('status', ['cancelled', 'refunded'])
            ->latest()
            ->first();

        return inertia('account/index', [
            'openOrder' => $openOrder instanceof Order ? OrderResource::make($openOrder) : null,
            'recentOrders' => OrderResource::collection($user->orders()->latest()->limit(self::RECENT_ORDERS)->get()),
            'defaultAddress' => $user->addresses()->where('is_default', true)->first(),
        ]);
    }
}
