<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Container\Attributes\Scoped;
use Illuminate\Support\Str;

/**
 * Head tags of the current page. They are rendered in app.blade.php and shared as the `head` prop, which
 * Inertia (`serverHead` in app.tsx) applies again on every client-side visit. Tags are matched on `data-inertia`.
 *
 * Pages are kept out of search engines until a controller describes them with page().
 */
#[Scoped]
final class Seo
{
    private const DEFAULT_IMAGE = '/images/og-default.png';

    private ?string $title = null;

    private ?string $description = null;

    private ?string $canonical = null;

    private bool $index = false;

    private ?string $image = null;

    private string $type = 'website';

    /** @var list<array<string, mixed>> */
    private array $schemas = [];

    /**
     * @param  string  $path  Canonical path, including the query parameters that belong to it.
     */
    public function page(string $title, ?string $description, string $path, bool $index = true, ?string $image = null, string $type = 'website'): self
    {
        $this->title = $title;
        $this->description = $description;
        $this->canonical = self::url($path);
        $this->index = $index;
        $this->image = $image;
        $this->type = $type;
        $this->schemas = [];

        return $this;
    }

    /** @param  array<string, mixed>|null  ...$schemas */
    public function schema(?array ...$schemas): self
    {
        array_push($this->schemas, ...array_values(array_filter($schemas)));

        return $this;
    }

    /**
     * Absolute URL on the configured domain, whichever host the request used.
     */
    public static function url(string $path): string
    {
        return Str::startsWith($path, ['http://', 'https://']) ? $path : rtrim((string) config('app.url'), '/').'/'.ltrim($path, '/');
    }

    /** @return list<string> */
    public function tags(): array
    {
        $name = (string) config('shop.name');
        $title = trim((string) $this->title);
        $title = $title === '' ? $name : (Str::endsWith($title, $name) ? $title : "{$title} – {$name}");
        $description = $this->description === null ? '' : Str::limit(Str::squish($this->description), 160, '…', preserveWords: true);
        $index = $this->index && app()->isProduction();

        $tags = [
            '<title data-inertia="">'.e($title).'</title>',
            self::meta('name', 'robots', $index ? 'index, follow, max-image-preview:large' : 'noindex, follow'),
        ];

        if ($description !== '') {
            $tags[] = self::meta('name', 'description', $description);
        }

        if ($this->canonical === null) {
            return $tags;
        }

        array_push(
            $tags,
            '<link data-inertia="canonical" rel="canonical" href="'.e($this->canonical).'">',
            self::meta('property', 'og:site_name', $name),
            self::meta('property', 'og:locale', 'nl_NL'),
            self::meta('property', 'og:type', $this->type),
            self::meta('property', 'og:title', $title),
            self::meta('property', 'og:url', $this->canonical),
            self::meta('property', 'og:image', self::url($this->image ?? self::DEFAULT_IMAGE)),
            self::meta('name', 'twitter:card', $this->image === null ? 'summary_large_image' : 'summary'),
        );

        if ($description !== '') {
            $tags[] = self::meta('property', 'og:description', $description);
        }

        if ($this->schemas !== []) {
            $tags[] = '<script data-inertia="schema" type="application/ld+json">'.self::json(['@context' => 'https://schema.org', '@graph' => $this->schemas]).'</script>';
        }

        return $tags;
    }

    private static function meta(string $attribute, string $key, string $content): string
    {
        return '<meta data-inertia="'.$key.'" '.$attribute.'="'.$key.'" content="'.e($content).'">';
    }

    /**
     * JSON without <, > and &, so a value can never close the script element.
     *
     * @param  array<string, mixed>  $data
     */
    private static function json(array $data): string
    {
        return json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
    }
}
