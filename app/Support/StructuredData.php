<?php

declare(strict_types=1);

namespace App\Support;

use App\Domain\Shipping\ShippingMethodResolver;
use App\Models\Article;
use App\Models\Product;
use Illuminate\Validation\ValidationException;

/**
 * Schema.org objects for the storefront, passed to Seo::schema().
 */
final class StructuredData
{
    private const COUNTRIES = ['NL', 'BE'];

    /** @return array<string, mixed> */
    public static function organization(): array
    {
        return array_filter([
            '@type' => 'OnlineStore',
            '@id' => Seo::url('/#organization'),
            'name' => config('shop.name'),
            'legalName' => config('shop.company.legal_name'),
            'url' => Seo::url('/'),
            'logo' => Seo::url('/images/apple-touch-icon.png'),
            'email' => config('shop.contact.email'),
            'telephone' => config('shop.contact.phone'),
            'address' => config('shop.contact.address'),
            'vatID' => config('shop.company.vat_number'),
        ], filled(...));
    }

    /** @return array<string, mixed> */
    public static function website(): array
    {
        return [
            '@type' => 'WebSite',
            '@id' => Seo::url('/#website'),
            'name' => config('shop.name'),
            'url' => Seo::url('/'),
            'inLanguage' => 'nl-NL',
            'publisher' => ['@id' => Seo::url('/#organization')],
            'potentialAction' => [
                '@type' => 'SearchAction',
                'target' => ['@type' => 'EntryPoint', 'urlTemplate' => Seo::url(route('catalog.search', absolute: false)).'?q={search_term_string}'],
                'query-input' => 'required name=search_term_string',
            ],
        ];
    }

    /**
     * @param  array<string, string>  $items  Paths keyed by label, without "Home".
     * @return array<string, mixed>
     */
    public static function breadcrumbs(array $items): array
    {
        $position = 0;
        $list = [];

        foreach (['Home' => '/', ...$items] as $name => $path) {
            $list[] = ['@type' => 'ListItem', 'position' => ++$position, 'name' => (string) $name, 'item' => Seo::url($path)];
        }

        return ['@type' => 'BreadcrumbList', 'itemListElement' => $list];
    }

    /**
     * Only for questions that are visible on the page.
     *
     * @param  iterable<array{question: string, answer: string}>  $faqs
     * @return array<string, mixed>|null
     */
    public static function faq(iterable $faqs): ?array
    {
        $questions = collect($faqs)->map(fn (array $faq): array => [
            '@type' => 'Question',
            'name' => $faq['question'],
            'acceptedAnswer' => ['@type' => 'Answer', 'text' => $faq['answer']],
        ])->values()->all();

        return $questions === [] ? null : ['@type' => 'FAQPage', 'mainEntity' => $questions];
    }

    /** @return array<string, mixed> */
    public static function article(Article $article, string $path, ?string $image, ?string $description): array
    {
        return array_filter([
            '@type' => 'Article',
            'headline' => $article->title,
            'description' => $description,
            'image' => $image === null ? null : Seo::url($image),
            'datePublished' => $article->publicationDate()?->toIso8601String(),
            'dateModified' => $article->updated_at?->toIso8601String(),
            'author' => $article->author_name ? ['@type' => 'Person', 'name' => $article->author_name] : self::seller(),
            'publisher' => self::seller(),
            'mainEntityOfPage' => Seo::url($path),
        ], filled(...));
    }

    /** @return array<string, mixed> */
    public static function product(Product $product, string $name, string $path, ?string $image, ?string $description): array
    {
        $number = $product->productable?->bricklink_id;

        return array_filter([
            '@type' => 'Product',
            'name' => $name,
            'description' => $description,
            'image' => $image === null ? null : Seo::url($image),
            'sku' => (string) $product->id,
            'mpn' => $number,
            'brand' => ['@type' => 'Brand', 'name' => 'LEGO'],
            'url' => Seo::url($path),
            'offers' => $product->is_active && $product->price > 0 ? array_filter([
                '@type' => 'Offer',
                'url' => Seo::url($path),
                'price' => number_format($product->price / 100, 2, '.', ''),
                'priceCurrency' => 'EUR',
                'availability' => 'https://schema.org/'.($product->isPurchasable() ? 'InStock' : 'OutOfStock'),
                'itemCondition' => 'https://schema.org/NewCondition',
                'seller' => self::seller(),
                'shippingDetails' => self::shippingDetails($product),
                'hasMerchantReturnPolicy' => [
                    '@type' => 'MerchantReturnPolicy',
                    'applicableCountry' => self::COUNTRIES,
                    'returnPolicyCategory' => 'https://schema.org/MerchantReturnFiniteReturnWindow',
                    'merchantReturnDays' => (int) config('shop.return_days'),
                    'returnMethod' => 'https://schema.org/ReturnByMail',
                    'returnFees' => 'https://schema.org/ReturnFeesCustomerResponsibility',
                ],
            ], filled(...)) : null,
        ], filled(...));
    }

    /**
     * The cheapest rate per country for one item, or nothing when its weight is unknown.
     *
     * @return list<array<string, mixed>>
     */
    private static function shippingDetails(Product $product): array
    {
        $weight = $product->productable?->weight_grams;

        if ($weight === null) {
            return [];
        }

        $details = [];

        foreach (self::COUNTRIES as $country) {
            try {
                $method = app(ShippingMethodResolver::class)->availableForCountry($country, (float) $weight, $product->price)[0];
            } catch (ValidationException) {
                continue;
            }

            $details[] = [
                '@type' => 'OfferShippingDetails',
                'shippingRate' => ['@type' => 'MonetaryAmount', 'value' => number_format($method['price_cents'] / 100, 2, '.', ''), 'currency' => 'EUR'],
                'shippingDestination' => ['@type' => 'DefinedRegion', 'addressCountry' => $country],
            ];
        }

        return $details;
    }

    /** @return array<string, mixed> */
    private static function seller(): array
    {
        return ['@type' => 'Organization', '@id' => Seo::url('/#organization'), 'name' => config('shop.name')];
    }
}
