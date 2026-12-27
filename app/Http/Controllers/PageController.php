<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Content\PageBlocks;
use App\Models\Page;
use App\Support\HeadingAnchors;
use Inertia\Response;

class PageController extends Controller
{
    public function show(Page $page): Response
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

        return inertia('pages/show', [
            'page' => $page,
            'toc' => $toc,
        ]);
    }
}
