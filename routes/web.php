<?php

use App\Http\Controllers\MooringsController;
use Illuminate\Support\Facades\Route;

Route::get('/', [MooringsController::class, 'index'])->name('levels.index');
Route::get('/levels/{number}', [MooringsController::class, 'show'])->whereNumber('number')->name('levels.show');
