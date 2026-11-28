<?php

use App\Enums\MachineStatus;
use App\Enums\WorkOrderStatus;
use App\Models\Machine;
use App\Models\PreventiveSchedule;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

it('redirects guests to the login page', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

it('can be visited by authenticated users', function () {
    $this->actingAs(User::factory()->create())
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('dashboard'));
});

it('shows stopped machines, overdue work orders and downtime per machine', function () {
    Carbon::setTestNow('2026-11-28 12:00');

    $press = Machine::factory()->create(['code' => 'PRS-01']);
    $lathe = Machine::factory()->create(['code' => 'LTH-01']);
    Machine::factory()->create(['code' => 'CNV-01']);

    // Lathe: 3h unplanned earlier this month, plus a 1h planned stop.
    $lathe->downtimes()->create(['type' => 'down', 'started_at' => '2026-11-10 08:00', 'ended_at' => '2026-11-10 11:00']);
    $lathe->downtimes()->create(['type' => 'maintenance', 'started_at' => '2026-11-12 08:00', 'ended_at' => '2026-11-12 09:00']);
    // Outside the 30-day window: ignored.
    $lathe->downtimes()->create(['type' => 'down', 'started_at' => '2026-09-01 08:00', 'ended_at' => '2026-09-01 18:00']);

    // Press went down 2 hours ago and is still down.
    Carbon::setTestNow('2026-11-28 10:00');
    $press->update(['status' => MachineStatus::Down]);
    Carbon::setTestNow('2026-11-28 12:00');

    $breakdown = WorkOrder::factory()->for($press)->create(['title' => 'Press hydraulic failure', 'priority' => 'critical']);
    WorkOrder::factory()->for($lathe)->create(['title' => 'Late lube job', 'due_date' => '2026-11-25']);
    $finished = WorkOrder::factory()->for($lathe)->create(['due_date' => '2026-11-20']);
    $finished->transitionTo(WorkOrderStatus::InProgress);
    $finished->transitionTo(WorkOrderStatus::Done);

    PreventiveSchedule::factory()->for($lathe)->create(['next_due_date' => '2026-12-02']);
    PreventiveSchedule::factory()->for($lathe)->create(['next_due_date' => '2027-01-15']);

    $this->actingAs(User::factory()->supervisor()->create())
        ->get('/dashboard')
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('stats.machines', 3)
            ->where('stats.running', 2)
            ->where('stats.down', 1)
            ->where('stats.openWorkOrders', 2)
            ->where('stats.overdueWorkOrders', 1)
            ->has('stoppedMachines', 1)
            ->where('stoppedMachines.0.code', 'PRS-01')
            ->where('stoppedMachines.0.work_order.id', $breakdown->id)
            ->has('overdueWorkOrders', 1)
            ->where('overdueWorkOrders.0.title', 'Late lube job')
            ->has('downtimeByMachine', 2)
            ->where('downtimeByMachine.0.code', 'LTH-01')
            ->where('downtimeByMachine.0.unplanned_minutes', 180)
            ->where('downtimeByMachine.0.planned_minutes', 60)
            ->where('downtimeByMachine.0.stops', 2)
            ->where('downtimeByMachine.1.code', 'PRS-01')
            ->where('downtimeByMachine.1.unplanned_minutes', 120)
            ->where('totalDowntimeMinutes', 360)
            ->has('upcomingPreventive', 1));
});

it('seeds a clean demo database', function () {
    $this->seed();

    expect(User::count())->toBe(6)
        ->and(Machine::where('status', MachineStatus::Down)->count())->toBe(2)
        ->and(WorkOrder::count())->toBeGreaterThan(10)
        ->and(WorkOrder::overdue()->count())->toBeGreaterThan(0)
        ->and(PreventiveSchedule::due()->count())->toBeGreaterThan(0);

    $this->actingAs(User::where('email', 'admin@plantops.test')->first())
        ->get('/dashboard')
        ->assertOk();
});
