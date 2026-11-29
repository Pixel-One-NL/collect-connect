<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\CartService;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(private CartService $cartService) {}

    /**
     * Add several products at once (the product page's "all colours" table).
     */
    public function storeMany(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:200'],
            'items.*.product_id' => ['required', 'integer', 'distinct', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        /** @var array<int, int> $quantities product id => requested quantity */
        $quantities = [];
        foreach ($validated['items'] as $item) {
            $quantities[(int) $item['product_id']] = (int) $item['quantity'];
        }

        $products = Product::query()->whereKey(array_keys($quantities))->get();
        $added = $products->filter(fn (Product $product): bool => $product->isPurchasable());

        foreach ($added as $product) {
            $this->cartService->addItem($product, $quantities[$product->id] ?? 0);
        }

        if ($added->isEmpty()) {
            Toast::error('Geen van deze kleuren is nog op voorraad.', 'Niet toegevoegd');

            return back();
        }

        $pieces = $added->sum(fn (Product $product): int => min($quantities[$product->id] ?? 0, $product->stock));
        $colors = $added->count();

        Toast::success(
            sprintf('%d stuks in %d %s', $pieces, $colors, $colors === 1 ? 'kleur' : 'kleuren'),
            'Toegevoegd aan je winkelwagen',
            ['label' => 'Bekijk winkelwagen', 'href' => route('cart.show', absolute: false)],
        );

        return back();
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $product = Product::query()->whereKey($validated['product_id'])->firstOrFail();

        if (! $product->isPurchasable()) {
            Toast::error('Dit product is helaas niet meer op voorraad.', 'Niet toegevoegd');

            return back();
        }

        $this->cartService->addItem($product, $validated['quantity']);

        Toast::success(
            (string) ($product->commerce_title ?: $product->productable?->name),
            'Toegevoegd aan je winkelwagen',
            ['label' => 'Bekijk winkelwagen', 'href' => route('cart.show', absolute: false)],
        );

        return back();
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:'.$product->stock],
        ]);

        $this->cartService->setQuantity($product, $validated['quantity']);

        return back();
    }

    /**
     * Remove several lines at once (cart bulk selection).
     */
    public function destroyMany(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:500'],
            'ids.*' => ['integer'],
        ]);

        $ids = array_map(intval(...), $validated['ids']);
        $before = $this->cartService->getItems()->count();
        $this->cartService->removeItems($ids);
        $removed = $before - $this->cartService->getItems()->count();

        Toast::success(sprintf('%d %s verwijderd uit je mandje.', $removed, $removed === 1 ? 'onderdeel' : 'onderdelen'));

        return back();
    }

    public function clear(): RedirectResponse
    {
        $this->cartService->clear();

        Toast::success('Je mandje is leeg.');

        return back();
    }

    public function destroy(Product $product): RedirectResponse
    {
        $this->cartService->removeItem($product);

        return back();
    }
}
