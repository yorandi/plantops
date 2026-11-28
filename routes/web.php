<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MachineController;
use App\Http\Controllers\PreventiveScheduleController;
use App\Http\Controllers\WorkOrderController;
use App\Http\Controllers\WorkOrderStatusController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::post('locale', LocaleController::class)->name('locale');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('machines', MachineController::class);
    Route::resource('work-orders', WorkOrderController::class);
    Route::patch('work-orders/{work_order}/status', WorkOrderStatusController::class)->name('work-orders.status');

    Route::post('preventive-schedules/generate', [PreventiveScheduleController::class, 'generate'])->name('preventive-schedules.generate');
    Route::resource('preventive-schedules', PreventiveScheduleController::class)->except('show');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
