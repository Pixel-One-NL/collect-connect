<?php

declare(strict_types=1);

namespace App\Domain\Content;

use App\Models\Page;

/**
 * A published CMS page as a standalone HTML document, for mail attachments: customers must be
 * able to keep the terms and the withdrawal form as they were when they ordered.
 */
final class PageDocument
{
    public static function html(string $slug): ?string
    {
        $page = Page::query()->published()->where('slug', $slug)->first();
        if ($page === null) {
            return null;
        }

        $title = e(Placeholders::text($page->title));
        $body = implode("\n", array_map(self::block(...), PageBlocks::resolve($page)));
        // Links on the site are relative; an attachment needs the full address.
        $body = (string) preg_replace_callback('/href="(\/(?!\/)[^"]*)"/', fn (array $match): string => 'href="'.e(url(html_entity_decode($match[1]))).'"', $body);
        $shop = e((string) config('shop.name'));
        $url = e(url('/'));

        return <<<HTML
        <!DOCTYPE html>
        <html lang="nl">
        <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{$title} - {$shop}</title>
        <style>
        body { max-width: 44rem; margin: 2rem auto; padding: 0 1rem; font: 16px/1.6 Arial, sans-serif; color: #1f2937; }
        h1, h2, h3 { line-height: 1.25; color: #111827; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: .5rem; border: 1px solid #d1d5db; text-align: left; vertical-align: top; }
        aside { padding: .75rem 1rem; border-left: 4px solid #1d4ed8; background: #eff6ff; }
        footer { margin-top: 3rem; border-top: 1px solid #d1d5db; font-size: .875rem; }
        </style>
        </head>
        <body>
        <h1>{$title}</h1>
        {$body}
        <footer><p>{$shop} - {$url}</p></footer>
        </body>
        </html>
        HTML;
    }

    /** @param  array<string, mixed>  $block */
    private static function block(array $block): string
    {
        $data = is_array($block['data'] ?? null) ? $block['data'] : $block;
        $text = fn (string $key): string => is_string($data[$key] ?? null) ? e($data[$key]) : '';
        $title = $text('title');

        return match ($block['type'] ?? null) {
            'heading' => '<h2>'.$text('text').'</h2>',
            'html' => is_string($data['html'] ?? null) ? $data['html'] : '',
            'table' => self::table($data),
            'steps' => ($title === '' ? '' : "<h2>{$title}</h2>").'<ol>'.implode('', array_map(
                fn (array $item): string => '<li><strong>'.e((string) ($item['title'] ?? '')).'</strong><br>'.nl2br(e((string) ($item['text'] ?? '')), false).'</li>',
                $data['items'] ?? [],
            )).'</ol>',
            'callout' => '<aside>'.($title === '' ? '' : "<strong>{$title}</strong><br>").nl2br($text('text'), false).'</aside>',
            'text', null => $text('text') === '' ? '' : '<p>'.nl2br($text('text'), false).'</p>',
            default => '',
        };
    }

    /** @param  array<string, mixed>  $data */
    private static function table(array $data): string
    {
        $cells = fn (array $cells, string $tag): string => '<tr>'.implode('', array_map(fn (mixed $cell): string => "<{$tag}>".e((string) $cell)."</{$tag}>", $cells)).'</tr>';

        return '<table><thead>'.$cells($data['headers'] ?? [], 'th').'</thead><tbody>'
            .implode('', array_map(fn (array $row): string => $cells($row['cells'] ?? [], 'td'), $data['rows'] ?? []))
            .'</tbody></table>'
            .(is_string($data['caption'] ?? null) && $data['caption'] !== '' ? '<p><small>'.e($data['caption']).'</small></p>' : '');
    }
}
