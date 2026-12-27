<?php

declare(strict_types=1);

namespace App\Domain\Catalog;

/**
 * Splits a search query into words and translates them to the English used in
 * product names.
 */
final class SearchTerms
{
    /** A size such as "1x1", "2 x 4 x 3" or "1×1x2/3"; not part of a number like "970x199". */
    private const DIMENSION = '~(?<![\w/])\d{1,2}(?:/\d)?(?:\s*[x×*]\s*\d{1,2}(?:/\d)?)+(?![\w/])~u';

    /** Every word adds conditions to the query; nobody searches for more than this. */
    private const MAX_TERMS = 10;

    /**
     * @return list<SearchTerm>
     */
    public static function parse(string $query): array
    {
        $query = mb_strtolower($query);
        $terms = [];

        preg_match_all(self::DIMENSION, $query, $sizes);
        $words = self::words((string) preg_replace(self::DIMENSION, ' ', $query));

        $translations = self::translations();

        for ($index = 0; $index < count($words); $index++) {
            $word = $words[$index];
            $compound = self::compound($word, $words[$index + 1] ?? null, $translations);

            if ($compound !== null) {
                $word = $compound;
                $index++;
            }

            $terms[] = new SearchTerm($word, translations: $translations[$word] ?? []);
        }

        foreach ($sizes[0] as $size) {
            $terms[] = new SearchTerm($size, dimensions: self::dimensions($size));
        }

        // Only punctuation typed: search for that, rather than for nothing (everything).
        if ($terms === [] && trim($query) !== '') {
            $terms[] = new SearchTerm(trim($query));
        }

        return array_slice($terms, 0, self::MAX_TERMS);
    }

    /**
     * The query in English, for search engines that take one string.
     */
    public static function toEnglish(string $query): string
    {
        $english = implode(' ', array_map(fn (SearchTerm $term): string => $term->english(), self::parse($query)));

        return $english !== '' ? $english : $query;
    }

    /**
     * @return list<string>
     */
    private static function words(string $query): array
    {
        $words = array_map(fn (string $word): string => trim($word, " \"'“”‘’.:;!?()[]-/"), preg_split('/[\s,]+/u', $query) ?: []);
        $words = array_values(array_filter($words, fn (string $word): bool => $word !== ''));

        /** @var list<string> $stopWords */
        $stopWords = config('search.stop_words', []);
        $meaningful = array_values(array_diff($words, $stopWords));

        return $meaningful !== [] ? $meaningful : $words;
    }

    /**
     * "donker blauw" and "donkere blauwe" as the one word the dictionary knows.
     *
     * @param  array<string, list<string>>  $translations
     */
    private static function compound(string $word, ?string $next, array $translations): ?string
    {
        if ($next === null) {
            return null;
        }

        foreach ([$word.$next, preg_replace('/e$/', '', $word).$next] as $compound) {
            if (isset($translations[$compound])) {
                return $compound;
            }
        }

        return null;
    }

    /**
     * Names write the smallest side first, so "4x2" also looks for "2 x 4".
     *
     * @return list<string>
     */
    private static function dimensions(string $size): array
    {
        $sides = preg_split('/\s*[x×*]\s*/u', $size) ?: [$size];
        $dimensions = [implode(' x ', $sides)];

        if (count($sides) === 2 && (int) $sides[0] > (int) $sides[1]) {
            $dimensions[] = "{$sides[1]} x {$sides[0]}";
        }

        return $dimensions;
    }

    /**
     * @return array<string, list<string>> English alternatives per Dutch word.
     */
    private static function translations(): array
    {
        /** @var array<string, list<string>> $dictionary */
        $dictionary = config('search.translations', []);
        $translations = [];

        foreach ($dictionary as $english => $words) {
            foreach ($words as $word) {
                $translations[$word][] = $english;
            }
        }

        return $translations;
    }
}
