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

    public function test_every_theme_has_its_wording_art_and_palette(): void
    {
        $data = json_decode(file_get_contents(resource_path('data/themes.json')), true);
        $ids = array_column($data['themes'], 'id');
        $registry = file_get_contents(resource_path('js/themes/index.js'));
        $styles = file_get_contents(resource_path('css/app.css'));

        $this->assertContains($data['default'], $ids);
        $this->assertSame($ids, array_unique($ids));

        foreach ($data['themes'] as $theme) {
            $id = $theme['id'];
            foreach (['fixed', 'single', 'double', 'piece'] as $piece) {
                $this->assertNotEmpty($theme[$piece]['one'] ?? null, "{$id} {$piece}.one");
                $this->assertNotEmpty($theme[$piece]['many'] ?? null, "{$id} {$piece}.many");
            }
            $this->assertCount(2, $theme['win'], "{$id} win");
            $this->assertCount(2, $theme['last'], "{$id} last");
            $this->assertCount(12, $theme['chapters'], "{$id} chapters");

            $this->assertStringContainsString("id: '{$id}'", file_get_contents(resource_path("js/themes/{$id}.js")));
            $this->assertStringContainsString("[data-theme='{$id}']", file_get_contents(resource_path("css/themes/{$id}.css")));
            $this->assertStringContainsString("from './{$id}.js'", $registry);
            $this->assertStringContainsString("@import './themes/{$id}.css'", $styles);
        }

        $this->get('/')->assertSee('id="themes-data"', false);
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
