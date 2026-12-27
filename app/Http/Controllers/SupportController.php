<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Content\Placeholders;
use App\Http\Requests\TrackOrderRequest;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\Order;
use App\Support\Seo;
use App\Support\StructuredData;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SupportController extends Controller
{
    /**
     * Customer service hub: FAQ per category, order tracking and contact options.
     */
    public function index(Seo $seo): Response
    {
        $categories = FaqCategory::query()
            ->whereHas('faqs', self::published(...))
            ->with('faqs')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (FaqCategory $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'faqs' => $category->faqs->where('is_published', true)->map(Placeholders::faq(...))->values()->all(),
            ])
            ->values()
            ->all();
        $path = route('support.index', absolute: false);

        $seo->page(
            title: 'Klantenservice',
            description: 'Antwoord op vragen over bestellen, betalen, verzenden en retourneren. Volg je bestelling of neem contact op met Collect2Connect.',
            path: $path,
        )->schema(
            StructuredData::breadcrumbs(['Klantenservice' => $path]),
            StructuredData::faq(array_merge(...array_column($categories, 'faqs'))),
        );

        return inertia('support/index', ['categories' => $categories]);
    }

    /**
     * Order status lookup by order number and delivery postcode. Reveals the status only.
     */
    public function track(TrackOrderRequest $request): RedirectResponse
    {
        $postcode = self::normalisePostcode($request->string('postal_code')->toString());

        $order = Order::query()
            ->where('number', strtoupper(trim($request->string('number')->toString())))
            ->get()
            ->first(fn (Order $order): bool => self::normalisePostcode((string) $order->shipping_postal_code) === $postcode);

        if ($order === null) {
            throw ValidationException::withMessages(['number' => 'We vinden geen bestelling met dit nummer en deze postcode.']);
        }

        Inertia::flash('tracking', [
            'number' => $order->number,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            'fulfilment_status' => $order->fulfilment_status,
            'tracking_code' => $order->tracking_code,
            'tracking_url' => $order->tracking_url,
        ]);

        return back();
    }

    /**
     * @param  Builder<Faq>  $faq
     * @return Builder<Faq>
     */
    private static function published(Builder $faq): Builder
    {
        return $faq->where('is_published', true);
    }

    private static function normalisePostcode(string $postcode): string
    {
        return strtoupper((string) preg_replace('/\s+/', '', $postcode));
    }
}
