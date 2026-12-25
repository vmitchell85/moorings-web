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
