<!DOCTYPE html>
<html lang="nl">
@php
    // Load the page's own chunk together with the app, instead of after it.
    $pageFile = str_starts_with($page['component'], 'dev/')
        ? null
        : collect(['tsx', 'jsx'])->map(fn (string $extension): string => "resources/js/pages/{$page['component']}.{$extension}")->first(fn (string $file): bool => is_file(base_path($file)));
@endphp
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1">
    {!! implode("\n    ", app(App\Support\Seo::class)->tags()) !!}
    <link rel="preload" href="/fonts/InstrumentSans-Variable-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="icon" href="/favicon.ico" sizes="32x32">
    <link rel="icon" href="/images/coco-icon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
    @viteReactRefresh
    @vite(array_filter(['resources/js/app.tsx', $pageFile]))
    <x-inertia::head />
</head>
<body class="overflow-x-hidden">
    <x-inertia::app />
</body>
</html>
