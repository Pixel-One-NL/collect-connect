<html lang="nl">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <link rel="preload" href="/fonts/InstrumentSans-Variable-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="icon" href="/images/coco-icon.svg" type="image/svg+xml">

    @viteReactRefresh
    @vite('resources/js/app.tsx')

    <x-inertia::head />
</head>
<body class="overflow-x-hidden">
    <x-inertia::app />
</body>
</html>
