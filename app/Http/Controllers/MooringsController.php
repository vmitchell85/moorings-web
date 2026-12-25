<?php

namespace App\Http\Controllers;

use App\Puzzles\LevelRepository;
use Illuminate\View\View;

class MooringsController extends Controller
{
    public function __construct(private LevelRepository $levels) {}

    /**
     * Show the level select.
     */
    public function index(): View
    {
        return $this->game(null);
    }

    /**
     * Show one level's board.
     */
    public function show(int $number): View
    {
        abort_if($this->levels->find($number) === null, 404);

        return $this->game($number);
    }

    private function game(?int $levelNumber): View
    {
        return view('moorings', [
            'levels' => array_values($this->levels->all()),
            'levelNumber' => $levelNumber,
        ]);
    }
}
