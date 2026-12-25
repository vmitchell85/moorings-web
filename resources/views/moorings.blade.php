<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme="{{ $themes['default'] }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#0A1A2E">
        <script>
            try {
                var savedTheme = localStorage.getItem('moorings:theme');
                if (@json(collect($themes['themes'])->pluck('id')).includes(savedTheme)) {
                    document.documentElement.dataset.theme = savedTheme;
                }
            } catch (error) {}
        </script>
        <title>{{ $levelNumber ? "Level {$levelNumber} · Moorings" : 'Moorings' }}</title>
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='34' fill='%23E8574A'/%3E%3Crect x='16' y='42' width='68' height='16' fill='%23fff'/%3E%3C/svg%3E">

        @fonts
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <div class="harbor" id="backdrop" aria-hidden="true"></div>

        <main id="app" class="app" data-level="{{ $levelNumber }}" data-base-url="{{ url('/') }}"></main>

        <script type="application/json" id="levels-data">@json($levels)</script>
        <script type="application/json" id="themes-data">@json($themes)</script>
    </body>
</html>
