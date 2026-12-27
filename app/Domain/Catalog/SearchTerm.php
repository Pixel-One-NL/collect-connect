<?php

declare(strict_types=1);

namespace App\Domain\Catalog;

/**
 * One word of a search query, with the English words it may stand for.
 */
final readonly class SearchTerm
{
    /**
     * @param  string  $word  The word as typed, in lower case.
     * @param  list<string>  $translations  English alternatives from config/search.php.
     * @param  list<string>  $dimensions  "1 x 1" style spellings, when the word is a size.
     */
    public function __construct(
        public string $word,
        public array $translations = [],
        public array $dimensions = [],
    ) {}

    /**
     * Words to match as a whole. A translation is exact, and matching its Dutch
     * original loosely would find "glass" for "as".
     *
     * @return list<string>
     */
    public function wholeWords(): array
    {
        return match (true) {
            $this->dimensions !== [] => $this->dimensions,
            $this->translations !== [] => [...$this->translations, $this->word],
            default => [],
        };
    }

    /**
     * Whether the word can be (part of) a part number: "3024", "sw0001", "970c00".
     */
    public function isNumber(): bool
    {
        return $this->dimensions === [] && strlen($this->word) >= 3 && preg_match('/\d/', $this->word) === 1;
    }

    public function english(): string
    {
        return $this->dimensions[0] ?? $this->translations[0] ?? $this->word;
    }
}
