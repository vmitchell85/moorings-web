<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#0A1A2E">
        <title>{{ $levelNumber ? "Level {$levelNumber} · Moorings" : 'Moorings' }}</title>
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='34' fill='%23E8574A'/%3E%3Crect x='16' y='42' width='68' height='16' fill='%23fff'/%3E%3C/svg%3E">

        @fonts
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <div class="harbor" aria-hidden="true">
            <svg class="harbor-waves" viewBox="0 0 1600 900" preserveAspectRatio="none">
                @for ($line = 0; $line < 14; $line++)
                    @php
                        $y = 40 + $line * 62;
                        $amplitude = 6 + ($line % 4) * 3;
                        $wavelength = 200 + ($line % 3) * 80;
                        $points = [];
                        for ($x = -400; $x <= 2000; $x += 20) {
                            $points[] = $x.','.round($y + sin(($x / $wavelength) * 2 * M_PI + $line) * $amplitude, 1);
                        }
                    @endphp
                    <polyline class="harbor-wave" style="--drift: {{ 18 + ($line % 5) * 7 }}s; --shift: {{ $wavelength }}px; opacity: {{ 0.03 + ($line % 4) * 0.015 }}" points="{{ implode(' ', $points) }}" />
                @endfor
            </svg>
        </div>

        <main id="app" class="app" data-level="{{ $levelNumber }}" data-base-url="{{ url('/') }}"></main>

        <script type="application/json" id="levels-data">@json($levels)</script>
    </body>
</html>
