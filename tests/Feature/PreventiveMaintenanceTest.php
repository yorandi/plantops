<?php

use App\Actions\GeneratePreventiveWorkOrders;
use App\Enums\WorkOrderStatus;
use App\Enums\WorkOrderType;
use App\Models\Machine;
use App\Models\PreventiveSchedule;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Carbon;

beforeEach(fn () => Carbon::setTestNow('2026-11-28 07:00'));

it('creates a work order for a due schedule and moves the schedule forward', function () {
    $technician = User::factory()->technician()->create();
    $schedule = PreventiveSchedule::factory()->create([
        'title' => 'Replace air filter',
        'interval_days' => 30,
        'next_due_date' => '2026-11-28',
        'assigned_to' => $technician->id,
        'priority' => 'high',
    ]);

    $result = app(GeneratePreventiveWorkOrders::class)->handle();

    expect($result['created'])->toHaveCount(1);

    $workOrder = WorkOrder::sole();
    expect($workOrder->title)->toBe('Replace air filter')
        ->and($workOrder->type)->toBe(WorkOrderType::Preventive)
        ->and($workOrder->preventive_schedule_id)->toBe($schedule->id)
        ->and($workOrder->machine_id)->toBe($schedule->machine_id)
        ->and($workOrder->assigned_to)->toBe($technician->id)
        ->and($workOrder->priority->value)->toBe('high')
        ->and($workOrder->due_date->toDateString())->toBe('2026-11-28')
        ->and($workOrder->statusChanges[0]->note)->toBe('Generated from preventive schedule');

    $schedule->refresh();
    expect($schedule->next_due_date->toDateString())->toBe('2026-12-28')
        ->and($schedule->last_generated_at)->not->toBeNull();
});

it('ignores schedules that are not due or paused', function () {
    PreventiveSchedule::factory()->create(['next_due_date' => '2026-11-29']);
    PreventiveSchedule::factory()->inactive()->create(['next_due_date' => '2026-11-01']);

    app(GeneratePreventiveWorkOrders::class)->handle();

    expect(WorkOrder::count())->toBe(0);
});

it('is safe to run more than once', function () {
    PreventiveSchedule::factory()->due()->create(['interval_days' => 7]);

    app(GeneratePreventiveWorkOrders::class)->handle();
    app(GeneratePreventiveWorkOrders::class)->handle();

    expect(WorkOrder::count())->toBe(1);
});

it('skips missed cycles so the next due date is in the future', function () {
    $schedule = PreventiveSchedule::factory()->create(['interval_days' => 7, 'next_due_date' => '2026-11-01']);

    app(GeneratePreventiveWorkOrders::class)->handle();

    // 11-01 + 7n: 11-08, 11-15, 11-22, 11-29 is the first date after today.
    expect($schedule->fresh()->next_due_date->toDateString())->toBe('2026-11-29')
        ->and(WorkOrder::sole()->due_date->toDateString())->toBe('2026-11-01');
});

it('does not stack a new work order on an unfinished one', function () {
    $schedule = PreventiveSchedule::factory()->due()->create(['interval_days' => 7]);
    app(GeneratePreventiveWorkOrders::class)->handle();

    Carbon::setTestNow('2026-12-05 07:00');
    $result = app(GeneratePreventiveWorkOrders::class)->handle();

    expect($result['created'])->toBeEmpty()
        ->and($result['skipped'])->toHaveCount(1)
        ->and(WorkOrder::count())->toBe(1)
        ->and($schedule->fresh()->next_due_date->toDateString())->toBe('2026-12-12');

    $previous = WorkOrder::sole();
    $previous->transitionTo(WorkOrderStatus::InProgress);
    $previous->transitionTo(WorkOrderStatus::Done);

    Carbon::setTestNow('2026-12-12 07:00');
    app(GeneratePreventiveWorkOrders::class)->handle();

    expect(WorkOrder::count())->toBe(2);
});

it('runs from the artisan command and is scheduled hourly', function () {
    PreventiveSchedule::factory()->due()->create();

    $this->artisan('plantops:generate-preventive')
        ->expectsOutputToContain('1 work order(s) created')
        ->assertSuccessful();

    $event = collect(app(Schedule::class)->events())
        ->first(fn ($event) => str_contains($event->command ?? '', 'plantops:generate-preventive'));

    expect($event)->not->toBeNull()
        ->and($event->expression)->toBe('0 * * * *');
});

it('lets supervisors trigger the generator but not technicians', function () {
    PreventiveSchedule::factory()->due()->create();

    $this->actingAs(User::factory()->technician()->create())
        ->post('/preventive-schedules/generate')
        ->assertForbidden();

    $this->actingAs(User::factory()->supervisor()->create())
        ->post('/preventive-schedules/generate')
        ->assertSessionHas('success', '1 preventive work order(s) created.');

    expect(WorkOrder::count())->toBe(1);
});

it('lets supervisors manage schedules', function () {
    $machine = Machine::factory()->create();
    $supervisor = User::factory()->supervisor()->create();

    $this->actingAs(User::factory()->technician()->create())
        ->post('/preventive-schedules', [])
        ->assertForbidden();

    $this->actingAs($supervisor)
        ->post('/preventive-schedules', [
            'machine_id' => $machine->id,
            'title' => 'Belt tension check',
            'interval_days' => 14,
            'next_due_date' => '2026-12-01',
            'priority' => 'medium',
            'is_active' => true,
        ])
        ->assertRedirect('/preventive-schedules');

    $schedule = PreventiveSchedule::sole();
    expect($schedule->interval_days)->toBe(14);

    $this->put("/preventive-schedules/{$schedule->id}", [
        'machine_id' => $machine->id,
        'title' => 'Belt tension check',
        'interval_days' => 0,
        'next_due_date' => '2026-12-01',
        'priority' => 'medium',
    ])->assertSessionHasErrors('interval_days');

    $this->delete("/preventive-schedules/{$schedule->id}")->assertRedirect('/preventive-schedules');
    expect(PreventiveSchedule::count())->toBe(0);
});
