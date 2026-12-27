<?php

declare(strict_types=1);

namespace App\Mail;

use Illuminate\Support\Str;

/**
 * Formatting for the Markdown mail views.
 */
class MailText
{
    /**
     * One line of untrusted text, safe to print unescaped in a Markdown view. All
     * punctuation becomes an HTML entity, so it can form neither HTML nor Markdown
     * (links, headings, table cells), while the text version decodes it again.
     */
    public static function line(?string $value): string
    {
        return (string) preg_replace_callback(
            '/[!-\/:-@\[-`{-~]/',
            fn (array $match): string => '&#'.ord($match[0]).';',
            Str::squish((string) $value),
        );
    }

    /** Untrusted text whose line breaks are kept. */
    public static function lines(?string $value): string
    {
        return collect(preg_split('/\R/u', (string) $value) ?: [])
            ->map(self::line(...))->filter()->implode("  \n");
    }

    public static function euro(int $cents): string
    {
        return '€ '.number_format($cents / 100, 2, ',', '.');
    }
}
