<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Gives h2/h3 headings in (already sanitised) HTML a stable id and returns a table of contents.
 */
final class HeadingAnchors
{
    /**
     * @param  array<string, true>  $used  Ids already taken on the page; updated in place.
     * @return array{html: string, toc: list<array{id: string, text: string, level: int}>}
     */
    public static function apply(string $html, array &$used = []): array
    {
        $toc = [];

        $html = (string) preg_replace_callback('/<h([23])(\s[^>]*)?>(.*?)<\/h\1>/is', function (array $match) use (&$toc, &$used): string {
            $text = trim(html_entity_decode(strip_tags($match[3]), ENT_QUOTES | ENT_HTML5));
            $id = self::uniqueId($text, $used);
            $toc[] = ['id' => $id, 'text' => $text, 'level' => (int) $match[1]];
            $attributes = (string) preg_replace('/\sid="[^"]*"/i', '', $match[2]);

            return "<h{$match[1]} id=\"{$id}\"{$attributes}>{$match[3]}</h{$match[1]}>";
        }, $html);

        return ['html' => $html, 'toc' => $toc];
    }

    /**
     * @param  array<string, true>  $used
     */
    public static function uniqueId(string $text, array &$used): string
    {
        $base = Str::slug($text) ?: 'sectie';
        $id = $base;

        for ($suffix = 2; isset($used[$id]); $suffix++) {
            $id = "{$base}-{$suffix}";
        }

        $used[$id] = true;

        return $id;
    }
}
