<?php

declare(strict_types=1);

namespace App\Domain\Content;

use App\Models\Faq;
use App\Models\Page;
use App\Models\ShippingMethod;
use Illuminate\Support\Number;
use Illuminate\Support\Str;

/**
 * Turns stored CMS blocks into blocks that are safe and complete to show: placeholders filled in,
 * HTML sanitised and blocks that only reference data (questions, shipping rates) resolved.
 */
final class PageBlocks
{
    private const COUNTRIES = ['NL' => 'Nederland', 'BE' => 'België'];

    /** @return array<int, array<string, mixed>> */
    public static function resolve(Page $page): array
    {
        $blocks = array_map(self::resolveBlock(...), $page->blocks ?? []);

        $extra = ['page.updated_at' => $page->updated_at?->copy()->timezone('Europe/Amsterdam')->settings(['locale' => 'nl'])->isoFormat('D MMMM YYYY') ?? ''];

        array_walk_recursive($blocks, function (mixed &$value, string|int $key) use ($extra): void {
            if (is_string($value)) {
                $value = in_array($key, ['html', 'content'], true)
                    ? Str::sanitizeHtml(Placeholders::html($value, $extra))
                    : Placeholders::text($value, $extra);
            }
        });

        // Answers are HTML that Faq already sanitises, so they are added after the walk above.
        return array_map(self::withFaqs(...), $blocks);
    }

    /**
     * @param  array<string, mixed>  $block
     * @return array<string, mixed>
     */
    private static function resolveBlock(array $block): array
    {
        return ($block['type'] ?? null) === 'shipping_rates' ? self::shippingRates() : $block;
    }

    /**
     * @param  array<string, mixed>  $block
     * @return array<string, mixed>
     */
    private static function withFaqs(array $block): array
    {
        if (($block['type'] ?? null) !== 'faq') {
            return $block;
        }

        $categoryId = $block['data']['faq_category_id'] ?? null;

        $block['data']['faqs'] = Faq::query()
            ->published()
            ->when($categoryId, fn ($query) => $query->where('faq_category_id', $categoryId), fn ($query) => $query->where('is_featured', true))
            ->orderBy('sort_order')
            ->limit(20)
            ->get()
            ->map(Placeholders::faq(...))
            ->values()
            ->all();

        return $block;
    }

    /**
     * The active shipping methods as a table block, so the text never contradicts the admin.
     *
     * @return array<string, mixed>
     */
    private static function shippingRates(): array
    {
        $rows = [];
        foreach (ShippingMethod::query()->where('is_active', true)->orderBy('id')->get() as $method) {
            foreach ($method->country_regions ?? [] as $country => $region) {
                foreach ($method->rate_bands ?? [] as $band) {
                    if (($band['shipping_code'] ?? null) !== $region || ! isset(self::COUNTRIES[$country], $band['weight_max'], $band['price'])) {
                        continue;
                    }
                    $rows[] = [
                        'sort' => [array_search($country, array_keys(self::COUNTRIES), true), (float) $band['price'], (float) $band['weight_max']],
                        'cells' => [
                            self::COUNTRIES[$country],
                            $method->name.($method->track_trace ? ' (met track & trace)' : ''),
                            'tot en met '.Number::format((float) $band['weight_max'] / 1000, maxPrecision: 2, locale: 'nl').' kg',
                            (string) Number::currency((float) $band['price'], 'EUR', 'nl'),
                        ],
                    ];
                }
            }
        }

        if ($rows === []) {
            return ['type' => 'text', 'data' => ['text' => 'De verzendkosten zie je bij het afrekenen, voordat je je bestelling plaatst.']];
        }

        usort($rows, fn (array $a, array $b): int => $a['sort'] <=> $b['sort']);

        return ['type' => 'table', 'data' => [
            'caption' => 'Prijzen per bestelling, inclusief btw.',
            'headers' => ['Land', 'Verzendmethode', 'Gewicht', 'Kosten'],
            'rows' => array_map(fn (array $row): array => ['cells' => $row['cells']], $rows),
        ]];
    }
}
