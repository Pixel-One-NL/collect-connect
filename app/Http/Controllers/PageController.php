<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Content\PageBlocks;
use App\Models\Page;
use App\Support\HeadingAnchors;
use App\Support\Seo;
use App\Support\StructuredData;
use Inertia\Response;

class PageController extends Controller
{
    public function show(Page $page, Seo $seo): Response
    {
        abort_unless(Page::query()->published()->whereKey($page->id)->exists(), 404);
        $blocks = PageBlocks::resolve($page);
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

        $page->blocks = $blocks;

        $path = route('pages.show', $page, absolute: false);

        $seo->page(
            title: $page->meta_title ?: $page->title,
            description: $page->meta_description ?: $this->firstText($blocks),
            path: $path,
        )->schema(
            StructuredData::breadcrumbs([$page->title => $path]),
            StructuredData::faq(collect($blocks)->flatMap(fn (array $block): array => $block['data']['faqs'] ?? [])),
        );

        return inertia('pages/show', [
            'page' => $page,
            'toc' => $toc,
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $blocks
     */
    private function firstText(array $blocks): ?string
    {
        foreach ($blocks as $block) {
            $html = $block['data']['html'] ?? null;
            $text = is_string($html) ? trim(html_entity_decode(strip_tags(str_replace('<', ' <', $html)), ENT_QUOTES | ENT_HTML5)) : '';

            if ($text !== '') {
                return $text;
            }
        }

        return null;
    }
}
