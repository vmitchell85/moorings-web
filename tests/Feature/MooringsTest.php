<?php

namespace Tests\Feature;

use App\Puzzles\LevelRepository;
use Tests\TestCase;

class MooringsTest extends TestCase
{
    public function test_level_select_ships_every_level_without_solutions(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('id="levels-data"', false);

        $file = json_decode(file_get_contents(resource_path('data/levels.json')), true);
        $levels = $this->embeddedLevels($response->getContent());
        $this->assertCount(300, $levels);
        $this->assertSame($file['levels'][0]['buoys'], $levels[0]['buoys']);
        $this->assertArrayNotHasKey('solution', $levels[0]);
        $this->assertArrayNotHasKey('boats', $levels[0]);
    }

    public function test_level_pages_exist_only_for_real_levels(): void
    {
        $this->get('/levels/1')->assertOk()->assertSee('data-level="1"', false);
        $this->get('/levels/300')->assertOk()->assertSee('<title>Level 300 · Moorings</title>', false);
        $this->get('/levels/0')->assertNotFound();
        $this->get('/levels/301')->assertNotFound();
    }

    public function test_derived_levels_match_the_shared_level_file(): void
    {
        $file = json_decode(file_get_contents(resource_path('data/levels.json')), true);
        $levels = app(LevelRepository::class)->all();

        $this->assertCount(count($file['levels']), $levels);

        foreach ($file['levels'] as $entry) {
            $level = $levels[$entry['number']];
            foreach (['buoys', 'dinghies', 'longboats', 'rowCounts', 'colCounts'] as $field) {
                $this->assertSame($entry[$field], $level[$field], "Level {$entry['number']} {$field}");
            }
            $this->assertSame(count($entry['buoys']), $level['dinghies'] + $level['longboats'], "Level {$entry['number']} has one boat per buoy");
        }
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function embeddedLevels(string $html): array
    {
        preg_match('#<script type="application/json" id="levels-data">(.*?)</script>#s', $html, $matches);

        return json_decode($matches[1], true);
    }
}
