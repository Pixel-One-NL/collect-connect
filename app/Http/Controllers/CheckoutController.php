<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Order\Actions\PlaceOrderAction;
use App\Domain\Payment\Actions\SettleStripeSessionAction;
use App\Domain\Payment\Actions\StartPaymentAction;
use App\Domain\Payment\PaymentMethods;
use App\Domain\Shipping\ShippingMethodResolver;
use App\Http\Requests\Checkout\StoreCheckoutRequest;
use App\Http\Resources\Order\OrderResource;
use App\Models\Order;
use App\Models\ShippingMethod;
use App\Models\User;
use App\Services\CartService;
use App\Support\Toast;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Throwable;

class CheckoutController extends Controller
{
    public function __construct(
        private CartService $cartService,
        private ShippingMethodResolver $shipping,
    ) {}

    public function show(): Response|RedirectResponse
    {
        $this->cartService->revalidateStock();
        $items = $this->cartService->getItems();

        if ($items->isEmpty()) {
            return redirect()->route('cart.show');
        }

        $user = Auth::user();
        $address = $user?->addresses()->where('is_default', true)->first();
        $country = strtoupper((string) request()->query('country', data_get($address, 'country_code', 'NL')));

        try {
            $weight = $items->contains(fn (array $item): bool => $item['weight_grams'] === null) ? null : (float) $items->sum(fn (array $item): float => $item['weight_grams'] * $item['quantity']);
            $subtotalCents = (int) round($items->sum(fn (array $item): float => $item['price'] * $item['quantity']) * 100);
            $shippingMethods = $this->shipping->availableForCountry($country, $weight, $subtotalCents);
        } catch (ValidationException $exception) {
            $shippingMethods = [];
        }

        if (! session('checkout.token') || Order::query()->where('checkout_token', session('checkout.token'))->exists()) {
            session(['checkout.token' => (string) Str::uuid()]);
        }
        session(['checkout.review' => $this->fingerprint($items), 'checkout.shipping' => collect($shippingMethods)->pluck('price_cents', 'id')->all()]);

        return inertia('checkout/index', [
            'checkoutToken' => session('checkout.token'),
            'addresses' => $user?->addresses()->orderByDesc('is_default')->get() ?? [],
            'countries' => ShippingMethod::query()->where('is_active', true)->get()->flatMap(fn (ShippingMethod $method): array => array_keys($method->country_regions ?? []))->unique()->values(),
            'shippingError' => $shippingMethods === [] ? 'Geen passende verzendmethode beschikbaar voor het land en artikelgewicht.' : null,
            'items' => $items,
            'subtotal' => $items->sum(fn (array $i): float => $i['price'] * $i['quantity']),
            'weight_grams' => $this->cartService->getTotalWeightGrams(),
            'shippingMethods' => $shippingMethods,
            'paymentMethods' => PaymentMethods::forCountry($country),
            'defaultAddress' => $address,
            'user' => $user ? ['name' => $user->name, 'email' => $user->email] : null,
            'country' => $country,
        ]);
    }

    public function store(StoreCheckoutRequest $request, PlaceOrderAction $placeOrder): SymfonyResponse
    {
        $token = $request->validated('checkout_token') ?? session('checkout.token') ?? (string) Str::uuid();
        if (! session('checkout.token')) {
            session(['checkout.token' => $token]);
        }

        return \Illuminate\Support\Facades\Cache::lock('checkout:'.$token, 120)->block(10, fn (): SymfonyResponse => $this->storeOnce($request, $placeOrder));
    }

    private function storeOnce(StoreCheckoutRequest $request, PlaceOrderAction $placeOrder): SymfonyResponse
    {
        $validated = $request->validated();
        $token = $validated['checkout_token'] ?? session('checkout.token');
        if (! $token) {
            $token = (string) Str::uuid();
            session(['checkout.token' => $token]);
        }
        if ($existing = Order::query()->where('checkout_token', $token)->first()) {
            abort_unless(Gate::allows('viewPlaced', $existing), 403);

            return $this->orderRedirect($placeOrder->initiatePayment($existing));
        }
        abort_unless($token === session('checkout.token'), 419);
        $messages = $this->cartService->revalidateStock();
        $items = $this->cartService->getItems();
        if ($items->isEmpty()) {
            return redirect()->route('cart.show');
        }
        if ($messages !== [] || (session()->has('checkout.review') && session('checkout.review') !== $this->fingerprint($items))) {
            return redirect()->route('checkout.show')->withErrors(['cart' => 'Je winkelwagen of prijzen zijn gewijzigd. Controleer het overzicht en bevestig opnieuw.']);
        }
        $validated = $request->validated();
        $validated['checkout_token'] = $token;
        $validated['reviewed_shipping_cents'] = session('checkout.shipping.'.(int) $validated['shipping_method_id']);
        $country = strtoupper($validated['country_code']);

        try {
            $order = $placeOrder->handle(
                data: $validated,
                cartItems: $items,
                allowedPaymentMethods: PaymentMethods::forCountry($country),
            );
        } catch (ValidationException $exception) {
            return back()->withErrors($exception->errors());
        }

        return $this->orderRedirect($order);
    }

    /**
     * To the payment page when there is one, otherwise to the order. An Inertia
     * visit cannot follow a redirect to another domain, hence Inertia::location.
     */
    private function orderRedirect(Order $order): SymfonyResponse
    {
        if ($order->canPay() && filled(data_get($order->meta, 'redirect_url'))) {
            return Inertia::location(data_get($order->meta, 'redirect_url'));
        }

        if ($order->canPay() && ($order->payment_provider ?? config('payment.default')) === 'stripe') {
            return redirect()->route('checkout.confirmation', $order)
                ->withErrors(['payment' => 'De betaalpagina is op dit moment niet bereikbaar. Je bestelling is opgeslagen; probeer de betaling zo opnieuw.']);
        }

        return Auth::check() ? redirect()->route('account.orders.show', $order) : redirect()->route('checkout.confirmation', $order);
    }

    /** @param \Illuminate\Support\Collection<int, covariant array<string, mixed>> $items */
    private function fingerprint(\Illuminate\Support\Collection $items): string
    {
        return hash('sha256', $items->map(fn (array $item): array => [
            'id' => $item['id'], 'quantity' => $item['quantity'], 'price' => $item['price'],
        ])->sortBy('id')->values()->toJson());
    }

    public function confirmation(Order $order): Response
    {
        $isReturning = $this->isReturningFromStripe($order);

        if (! $isReturning) {
            $this->authorizeGuestConfirmation($order);
        } elseif ($order->paid_at === null && $order->refunded_cents === 0) {
            $this->settleReturningPayment($order);
        }

        if (Gate::denies('viewPlaced', $order)) {
            return inertia('checkout/payment-status', [
                'number' => $order->number,
                'status' => match (true) {
                    $order->status === 'cancelled' => 'cancelled',
                    $order->paid_at !== null => 'paid',
                    default => 'pending',
                },
            ]);
        }

        $order->load('items');

        return inertia('checkout/confirmation', [
            'order' => OrderResource::make($order),
            'canCreateAccount' => $order->user_id === null && ! Auth::check() && ! User::query()->where('email', $order->email)->exists(),
        ]);
    }

    /**
     * One-click account for a guest order: the details are already known, so
     * create the account, attach the order and mail a link to choose a password.
     */
    public function createAccount(Order $order): RedirectResponse
    {
        $this->authorizeGuestConfirmation($order);

        if ($order->user_id !== null || Auth::check()) {
            return back();
        }

        if (User::query()->where('email', $order->email)->exists()) {
            return back()->withErrors(['email' => 'Er bestaat al een account met dit e-mailadres. Log in om je bestellingen te zien.']);
        }

        $user = User::query()->create(['name' => $order->name, 'email' => $order->email, 'password' => Str::password(32)]);
        $order->forceFill(['user_id' => $user->id])->save();
        Password::sendResetLink(['email' => $user->email]);

        Toast::success('We hebben je een mail gestuurd om een wachtwoord te kiezen.', 'Account aangemaakt');

        return back();
    }

    /** Send the customer (back) to the payment page of an unpaid order. */
    public function pay(Order $order, PlaceOrderAction $placeOrder): SymfonyResponse
    {
        $this->authorizeGuestConfirmation($order);

        if ($order->paid_at === null && ! StartPaymentAction::isPossible($order)) {
            return redirect()->route('checkout.confirmation', $order)
                ->withErrors(['payment' => 'Deze bestelling kan niet meer worden betaald. Plaats een nieuwe bestelling.']);
        }

        return $this->orderRedirect($placeOrder->initiatePayment($order));
    }

    /**
     * Bank apps may open the return link in another browser, without the session
     * that placed the order. Knowing the session id proves the visitor just paid,
     * which is enough for the payment result but not for the order details.
     */
    private function isReturningFromStripe(Order $order): bool
    {
        $sessionId = request()->query('session_id');

        return $order->payment_provider === 'stripe' && $order->payment_reference !== null
            && is_string($sessionId) && hash_equals($order->payment_reference, $sessionId);
    }

    /**
     * The customer can return from Stripe before the webhook arrives. Whatever
     * goes wrong here, the webhook still settles the order.
     */
    private function settleReturningPayment(Order $order): void
    {
        try {
            app(SettleStripeSessionAction::class)->handle($order, (string) $order->payment_reference);
        } catch (Throwable $exception) {
            report($exception);
        }

        $order->refresh();
    }

    protected function authorizeGuestConfirmation(Order $order): void
    {
        abort_unless(Gate::allows('viewPlaced', $order), 403, 'Deze bestelling is niet beschikbaar.');
    }
}
