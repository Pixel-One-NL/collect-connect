<?php

declare(strict_types=1);

namespace Tests\Unit\Catalog;

use App\Domain\Catalog\SearchTerm;
use App\Domain\Catalog\SearchTerms;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SearchTermsTest extends TestCase
{
    /**
     * @param  list<string>  $words
     */
    #[DataProvider('queries')]
    public function test_a_query_is_split_into_words(string $query, array $words, string $english): void
    {
        $this->assertSame($words, array_map(fn (SearchTerm $term): string => $term->word, SearchTerms::parse($query)));
        $this->assertSame($english, SearchTerms::toEnglish($query));
    }

    /**
     * @return array<string, array{string, list<string>, string}>
     */
    public static function queries(): array
    {
        return [
            'number, name and size' => ['3024 Plate 1x1', ['3024', 'plate', '1x1'], '3024 plate 1 x 1'],
            'spaced size stays one word' => ['plate 1 x 1', ['plate', '1 x 1'], 'plate 1 x 1'],
            'multiplication sign and three sides' => ['2×4×3', ['2×4×3'], '2 x 4 x 3'],
            'fraction' => ['1x1x2/3', ['1x1x2/3'], '1 x 1 x 2/3'],
            'part number that looks like a size' => ['970x199', ['970x199'], '970x199'],
            'Dutch words' => ['rode steen', ['rode', 'steen'], 'red brick'],
            'compound colour in two words' => ['donkere blauwe plaat', ['donkerblauwe', 'plaat'], 'dark blue plate'],
            'stop words' => ['minifiguur met een helm', ['minifiguur', 'helm'], 'minifig helmet'],
            'only stop words' => ['van de', ['van', 'de'], 'van de'],
            'only punctuation' => ['!?', ['!?'], '!?'],
            'empty' => ['', [], ''],
        ];
    }

    public function test_a_word_keeps_every_translation_and_itself(): void
    {
        [$term] = SearchTerms::parse('grijs');

        $this->assertSame(['gray', 'grey', 'grijs'], $term->wholeWords());
    }

    public function test_a_size_with_the_largest_side_first_also_matches_the_usual_order(): void
    {
        $this->assertSame(['4 x 2', '2 x 4'], SearchTerms::parse('4x2')[0]->dimensions);
        $this->assertSame(['2 x 4'], SearchTerms::parse('2x4')[0]->dimensions);
    }

    public function test_the_number_of_words_is_limited(): void
    {
        $this->assertCount(10, SearchTerms::parse(str_repeat('plate ', 500)));
    }
}
