<?php

namespace App\Puzzles;

use RuntimeException;

/**
 * Loads Moorings levels from the shared level file and derives what the
 * player sees (buoys, kit, row and column counts) from each solution.
 *
 * Solution rows use the key shared with the iOS app: "O" is a buoy, "1" a
 * dinghy, any other capital letter one square of the longboat with that
 * letter, and "." an empty square.
 */
class LevelRepository
{
    public const SIZE = 6;

    /** @var array<int, array{number: int, buoys: list<array{0: int, 1: int}>, dinghies: int, longboats: int, rowCounts: list<int>, colCounts: list<int>, difficulty: float|null}>|null */
    private ?array $levels = null;

    public function __construct(private ?string $path = null)
    {
        $this->path ??= resource_path('data/levels.json');
    }

    /**
     * All levels in play order, keyed from 1.
     *
     * @return array<int, array{number: int, buoys: list<array{0: int, 1: int}>, dinghies: int, longboats: int, rowCounts: list<int>, colCounts: list<int>, difficulty: float|null}>
     */
    public function all(): array
    {
        if ($this->levels !== null) {
            return $this->levels;
        }

        $data = json_decode((string) file_get_contents($this->path), true, flags: JSON_THROW_ON_ERROR);
        $entries = array_is_list($data) ? $data : ($data['levels'] ?? []);

        $levels = [];
        foreach (array_values($entries) as $index => $entry) {
            $level = $this->parse($entry['rows'] ?? $entry['solution'] ?? [], $index + 1);
            $level['difficulty'] = isset($entry['difficulty']) ? (float) $entry['difficulty'] : null;
            $levels[$index + 1] = $level;
        }

        return $this->levels = $levels;
    }

    public function count(): int
    {
        return count($this->all());
    }

    /**
     * @return array{number: int, buoys: list<array{0: int, 1: int}>, dinghies: int, longboats: int, rowCounts: list<int>, colCounts: list<int>, difficulty: float|null}|null
     */
    public function find(int $number): ?array
    {
        return $this->all()[$number] ?? null;
    }

    /**
     * @param  list<string>  $rows
     * @return array{number: int, buoys: list<array{0: int, 1: int}>, dinghies: int, longboats: int, rowCounts: list<int>, colCounts: list<int>}
     */
    private function parse(array $rows, int $number): array
    {
        if (count($rows) !== self::SIZE) {
            throw new RuntimeException("Level {$number} needs ".self::SIZE.' rows.');
        }

        $buoys = [];
        $dinghies = 0;
        $longboatLetters = [];
        $rowCounts = array_fill(0, self::SIZE, 0);
        $colCounts = array_fill(0, self::SIZE, 0);

        foreach (array_values($rows) as $r => $row) {
            if (strlen($row) !== self::SIZE) {
                throw new RuntimeException("Level {$number} row {$r} needs ".self::SIZE.' squares.');
            }

            foreach (str_split($row) as $c => $square) {
                if ($square === '.') {
                    continue;
                }

                if ($square === 'O') {
                    $buoys[] = [$r, $c];

                    continue;
                }

                if ($square === '1') {
                    $dinghies++;
                } elseif (ctype_upper($square)) {
                    $longboatLetters[$square] = ($longboatLetters[$square] ?? 0) + 1;
                } else {
                    throw new RuntimeException("Level {$number} has an unknown square '{$square}'.");
                }

                $rowCounts[$r]++;
                $colCounts[$c]++;
            }
        }

        foreach ($longboatLetters as $letter => $squares) {
            if ($squares !== 2) {
                throw new RuntimeException("Level {$number} longboat {$letter} covers {$squares} squares.");
            }
        }

        return [
            'number' => $number,
            'buoys' => $buoys,
            'dinghies' => $dinghies,
            'longboats' => count($longboatLetters),
            'rowCounts' => $rowCounts,
            'colCounts' => $colCounts,
        ];
    }
}
