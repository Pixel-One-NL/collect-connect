<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Product\Queries\TrendingProductsQuery;
use App\Http\Resources\Product\ProductResource;
use App\Services\CartService;
use Inertia\Response;

class CartPageController extends Controller
{
    public function __construct(private CartService $cartService) {}

    public function __invoke(): Response
    {
        $messages = $this->cartService->revalidateStock();
        $items = $this->cartService->getItems();

        return inertia('cart/index', [
            'items' => $items,
            'total' => $items->sum(fn (array $item): float => $item['price'] * $item['quantity']),
            'messages' => $messages,
            'cross_sell' => fn () => ProductResource::collection(TrendingProductsQuery::get(6, $items->pluck('id')->all())),
        ]);
    }
}
