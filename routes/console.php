<?php

use Illuminate\Support\Facades\Schedule;

/*
| Preventive maintenance: turn due schedules into work orders. The job is
| idempotent, so running it hourly just means new or edited schedules are
| picked up quickly. Needs the scheduler running, e.g. `php artisan
| schedule:work` locally or a cron entry for `schedule:run` in production.
*/
Schedule::command('plantops:generate-preventive')
    ->hourly()
    ->withoutOverlapping()
    ->onOneServer();

// Public demo (DEMO_MODE=true): start every day with fresh, realistic data.
Schedule::command('plantops:reset-demo')
    ->dailyAt(config('plantops.demo_reset_at'))
    ->when(fn () => config('plantops.demo_mode'))
    ->onOneServer();
