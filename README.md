# Moorings (web)

Moorings is a 6×6 logic puzzle set in a harbor at night. Each buoy needs its own boat directly above, below, left or right of it. Boats never touch, not even at the corners. Every row and column count must match. This is the Laravel web version of the iOS game, and both play the same 300 levels.

## Setup

You need PHP 8.4.1 or newer, Composer, and Node.js.

```sh
composer install
cp .env.example .env
php artisan key:generate
npm install
npm run build
php artisan serve
```

Then open http://localhost:8000. For live asset reloading, run `npm run dev` alongside the server. Run the tests with `php artisan test`.

The app has no database tables or accounts. The browser keeps progress in localStorage and in a year-long `moorings_solved` cookie, and merges the two on load.

## Levels

[`resources/data/levels.json`](resources/data/levels.json) holds all 300 levels, ordered from easiest to hardest. The iOS app uses the same file, so don't edit it by hand. Regenerate it with the script beside it:

```sh
python3 resources/data/generate_levels.py 300 2026 > resources/data/levels.json
```

The arguments are the level count and the random seed. With `300 2026` the script rebuilds the shipped file byte for byte in about 40 seconds. Every level has exactly one solution given its row and column counts.

Each level's `solution` uses this key: `O` is a buoy, `1` a dinghy, a pair of matching letters (`A`, `B`) one longboat, and `.` water. [`LevelRepository`](app/Puzzles/LevelRepository.php) works out the buoys, boat kit, and counts from the solution. The page never sends solutions to the browser.

If a new file changes a level's board, saved progress for that level is dropped.

## Themes

Players pick a theme in Settings, and the browser remembers the choice. Every theme uses the same rules, levels, and progress; only the art, colors, and wording change. Moorings is the default.

Adding a theme takes four steps:

1. Add its wording to [`resources/data/themes.json`](resources/data/themes.json): piece names, title, win and last-level messages, and 12 chapter names. The iOS app shares this file.
2. Write `resources/js/themes/<id>.js` with the art for the fixed piece, the single, the double, the dot, and the page backdrop. [`shared.js`](resources/js/themes/shared.js) describes the interface, and [`moorings.js`](resources/js/themes/moorings.js) is the reference.
3. Write `resources/css/themes/<id>.css` with the theme's palette on `[data-theme='<id>']`, copying the variables from [`moorings.css`](resources/css/themes/moorings.css).
4. Import both files in [`resources/js/themes/index.js`](resources/js/themes/index.js) and [`resources/css/app.css`](resources/css/app.css).

`php artisan test` checks that every theme in `themes.json` has complete wording and both files.
