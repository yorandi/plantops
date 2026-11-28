<?php

use App\Http\Controllers\MachineController;
use App\Http\Controllers\WorkOrderController;
use App\Http\Controllers\WorkOrderStatusController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::resource('machines', MachineController::class);
    Route::resource('work-orders', WorkOrderController::class);
    Route::patch('work-orders/{work_order}/status', WorkOrderStatusController::class)->name('work-orders.status');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
