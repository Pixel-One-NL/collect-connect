<?php

declare(strict_types=1);

namespace App\Domain\Content;

use App\Models\Faq;
use Illuminate\Support\Number;

/**
 * Fills {{shop.*}} placeholders in editorial texts from config/shop.php, so company details are
 * entered once. A missing detail becomes neutral wording or nothing, never a raw placeholder.
 */
final class Placeholders
{
    private const PATTERN = '/{{\s*([a-z0-9_.]+)\s*}}/i';

    /**
     * For values that are escaped when they are rendered (React, PageDocument).
     *
     * @param  array<string, string>  $extra
     */
    public static function text(string $text, array $extra = []): string
    {
        if (! str_contains($text, '{{')) {
            return $text;
        }

        $values = [...self::values(), ...$extra];

        return (string) preg_replace_callback(self::PATTERN, fn (array $match): string => $values[strtolower($match[1])] ?? '', $text);
    }

    /**
     * For HTML: values are escaped and multi-line values keep their line breaks.
     *
     * @param  array<string, string>  $extra
     */
    public static function html(string $html, array $extra = []): string
    {
        if (! str_contains($html, '{{')) {
            return $html;
        }

        $values = array_map(fn (string $value): string => nl2br(e($value), false), [...self::values(), ...$extra]);
        $email = self::config('contact.email');
        if ($email !== null) {
            $values['shop.contact'] = str_replace(e($email), '<a href="mailto:'.e($email).'">'.e($email).'</a>', $values['shop.contact']);
        } else {
            $values['shop.contact'] = '<a href="'.e(route('contact', absolute: false)).'">'.$values['shop.contact'].'</a>';
        }

        $html = (string) preg_replace_callback(self::PATTERN, fn (array $match): string => $values[strtolower($match[1])] ?? '', $html);

        // A paragraph that only held a detail that is not set.
        return (string) preg_replace('/<p>\s*<\/p>/', '', $html);
    }

    /** @return array{id: int, question: string, answer: string, category: string|null} */
    public static function faq(Faq $faq): array
    {
        $data = $faq->toStorefront();
        $data['question'] = self::text($data['question']);
        $data['answer'] = self::html($data['answer']);

        return $data;
    }

    /** @return array<string, string> */
    private static function values(): array
    {
        $name = (string) config('shop.name');
        $legalName = self::config('company.legal_name');
        $email = self::config('contact.email');
        $phone = self::config('contact.phone');
        $address = self::config('contact.address');
        $cutoff = self::config('same_day_cutoff');
        $freeFrom = config('shop.free_shipping_from');

        return [
            'shop.name' => $name,
            'shop.url' => url('/'),
            'shop.legal_name' => $legalName ?? $name,
            'shop.email' => $email ?? '',
            'shop.phone' => $phone ?? '',
            'shop.address' => $address ?? '',
            'shop.opening_hours' => self::config('contact.opening_hours') ?? '',
            'shop.coc_number' => self::config('company.coc_number') ?? '',
            'shop.vat_number' => self::config('company.vat_number') ?? '',
            'shop.return_address' => self::config('contact.return_address') ?? 'het retouradres dat we je per e-mail sturen',
            'shop.return_days' => (string) config('shop.return_days'),
            'shop.contact' => $email === null ? 'het contactformulier' : $email.($phone === null ? '' : " of {$phone}"),
            'shop.details' => implode("\n", array_filter([
                $legalName === null || $legalName === $name ? $name : "{$legalName} (handelend onder de naam {$name})",
                $address === null ? null : "Adres: {$address}",
                $email === null ? null : "E-mail: {$email}",
                $phone === null ? null : "Telefoon: {$phone}",
                self::config('contact.opening_hours') === null ? null : 'Bereikbaar: '.self::config('contact.opening_hours'),
                self::config('company.coc_number') === null ? null : 'KvK-nummer: '.self::config('company.coc_number'),
                self::config('company.vat_number') === null ? null : 'Btw-identificatienummer: '.self::config('company.vat_number'),
            ])),
            'shop.same_day' => $cutoff === null ? '' : "Bestel je op een werkdag vóór {$cutoff} uur, dan versturen we je bestelling dezelfde dag.",
            'shop.free_shipping' => is_int($freeFrom) && $freeFrom > 0
                ? 'Vanaf '.Number::currency($freeFrom / 100, 'EUR', 'nl').' aan artikelen verzenden we gratis.'
                : '',
            'site.session_cookie' => (string) config('session.cookie'),
            'site.session_minutes' => (string) config('session.lifetime'),
        ];
    }

    private static function config(string $key): ?string
    {
        $value = config("shop.{$key}");

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }
}
