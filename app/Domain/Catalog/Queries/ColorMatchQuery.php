<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Queries;

use App\Domain\Catalog\SearchTerm;
use App\Models\Color;

/**
 * Matches search words to colours. Runs in PHP because there are only a few
 * hundred colours and "red" must not match "Reddish Brown".
 */
final class ColorMatchQuery
{
    /** @var array<int, string>|null Lower case names, padded with spaces, by colour id. */
    private ?array $names = null;

    /**
     * Colours the word names in full ("rood": Red, Dark Red), or else colours
     * with a word starting with it ("yell").
     *
     * @return list<int>
     */
    public function ids(SearchTerm $term): array
    {
        return $this->wholeWordIds($term) ?: ($term->wholeWords() === [] && mb_strlen($term->word) >= 3
            ? $this->containing([" {$term->word}"])
            : []);
    }

    /**
     * @return list<int>
     */
    public function wholeWordIds(SearchTerm $term): array
    {
        return $term->dimensions === [] ? $this->containing(self::needles($term)) : [];
    }

    /**
     * Colours made up of nothing but the searched words: "Red" for "rood 3001".
     *
     * @param  list<SearchTerm>  $terms
     * @return list<int>
     */
    public function exactIds(array $terms): array
    {
        $needles = array_merge(...array_map(self::needles(...), $terms));
        // Longest first, so "dark blue" is taken before "blue".
        usort($needles, fn (string $a, string $b): int => strlen($b) <=> strlen($a));

        return array_keys(array_filter($this->names(), fn (string $name): bool => trim(str_replace($needles, ' ', $name)) === ''));
    }

    /**
     * @return list<string>
     */
    private static function needles(SearchTerm $term): array
    {
        return array_map(
            fn (string $word): string => ' '.str_replace('-', ' ', $word).' ',
            $term->wholeWords() ?: [$term->word],
        );
    }

    /**
     * @param  list<string>  $needles
     * @return list<int>
     */
    private function containing(array $needles): array
    {
        return array_keys(array_filter($this->names(), function (string $name) use ($needles): bool {
            foreach ($needles as $needle) {
                if (str_contains($name, $needle)) {
                    return true;
                }
            }

            return false;
        }));
    }

    /**
     * Without placeholders such as "(Not Applicable)", which are no colour.
     *
     * @return array<int, string>
     */
    private function names(): array
    {
        return $this->names ??= Color::query()
            ->pluck('name', 'id')
            ->reject(fn (string $name): bool => str_starts_with($name, '(') || str_starts_with($name, '['))
            ->map(fn (string $name): string => ' '.str_replace('-', ' ', mb_strtolower($name)).' ')
            ->all();
    }
}
