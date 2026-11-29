<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\Page;
use App\Support\HeadingAnchors;
use Illuminate\Support\Str;
use Inertia\Response;

class PageController extends Controller
{
    public function show(Page $page): Response
    {
        abort_unless(Page::query()->published()->whereKey($page->id)->exists(), 404);
        $blocks = $page->blocks ?? [];
        array_walk_recursive($blocks, function (mixed &$value, string|int $key): void {
            if (in_array($key, ['html', 'content'], true) && is_string($value)) {
                $value = Str::sanitizeHtml($value);
            }
        });
        $used = [];
        $toc = [];
        foreach ($blocks as &$block) {
            if (($block['type'] ?? null) === 'heading' && is_string($block['data']['text'] ?? null)) {
                $block['data']['id'] = HeadingAnchors::uniqueId($block['data']['text'], $used);
                $toc[] = ['id' => $block['data']['id'], 'text' => $block['data']['text'], 'level' => 2];
            }
            if (($block['type'] ?? null) === 'html' && is_string($block['data']['html'] ?? null)) {
                $anchored = HeadingAnchors::apply($block['data']['html'], $used);
                $block['data']['html'] = $anchored['html'];
                array_push($toc, ...$anchored['toc']);
            }
        }
        unset($block);

        $page->blocks = array_map(self::resolveBlock(...), $blocks);

        return inertia('pages/show', [
            'page' => $page,
            'toc' => $toc,
        ]);
    }

    /**
     * Fills in data a block only references, such as the questions of a FAQ block.
     *
     * @param  array<string, mixed>  $block
     * @return array<string, mixed>
     */
    private static function resolveBlock(array $block): array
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
            ->map(fn (Faq $faq): array => $faq->toStorefront())
            ->values()
            ->all();

        return $block;
    }
}
