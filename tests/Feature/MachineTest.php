<?php

use App\Enums\MachineStatus;
use App\Models\Machine;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

$validMachine = fn (array $overrides = []) => [
    'code' => 'cnc-09',
    'name' => 'Vertical Machining Center',
    'location' => 'CNC Machining Shop',
    'manufacturer' => 'Haas',
    'status' => 'running',
    ...$overrides,
];

it('lists machines with search and status filters', function () {
    Machine::factory()->create(['code' => 'CNC-01', 'name' => 'Lathe']);
    Machine::factory()->down()->create(['code' => 'INJ-01', 'name' => 'Injection Molding']);

    $this->actingAs(User::factory()->technician()->create())
        ->get('/machines?status=down')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('machines/index')
            ->has('machines.data', 1)
            ->where('machines.data.0.code', 'INJ-01'));

    $this->get('/machines?search=lathe')
        ->assertInertia(fn (Assert $page) => $page->has('machines.data', 1)->where('machines.data.0.code', 'CNC-01'));
});

it('lets a supervisor add a machine', function () use ($validMachine) {
    $this->actingAs(User::factory()->supervisor()->create())
        ->post('/machines', $validMachine())
        ->assertRedirect();

    $machine = Machine::sole();
    expect($machine->code)->toBe('CNC-09')
        ->and($machine->status)->toBe(MachineStatus::Running);
});

it('validates machine codes', function () use ($validMachine) {
    Machine::factory()->create(['code' => 'CNC-09']);
    $this->actingAs(User::factory()->supervisor()->create());

    $this->post('/machines', $validMachine())->assertSessionHasErrors('code');
    $this->post('/machines', $validMachine(['code' => 'bad code!']))->assertSessionHasErrors('code');
    $this->post('/machines', $validMachine(['code' => 'CNC-10', 'status' => 'broken']))->assertSessionHasErrors('status');
});

it('lets a supervisor update a machine', function () use ($validMachine) {
    $machine = Machine::factory()->create();

    $this->actingAs(User::factory()->supervisor()->create())
        ->put("/machines/{$machine->id}", $validMachine(['code' => $machine->code, 'name' => 'Renamed']))
        ->assertRedirect("/machines/{$machine->id}");

    expect($machine->fresh()->name)->toBe('Renamed');
});

it('blocks technicians from managing machines', function () use ($validMachine) {
    $machine = Machine::factory()->create();
    $this->actingAs(User::factory()->technician()->create());

    $this->get('/machines/create')->assertForbidden();
    $this->post('/machines', $validMachine())->assertForbidden();
    $this->get("/machines/{$machine->id}/edit")->assertForbidden();
    $this->put("/machines/{$machine->id}", $validMachine())->assertForbidden();
    $this->delete("/machines/{$machine->id}")->assertForbidden();
    $this->get("/machines/{$machine->id}")->assertOk();
});

it('only lets admins delete machines', function () {
    $machine = Machine::factory()->create();

    $this->actingAs(User::factory()->supervisor()->create())
        ->delete("/machines/{$machine->id}")
        ->assertForbidden();

    $this->actingAs(User::factory()->admin()->create())
        ->delete("/machines/{$machine->id}")
        ->assertRedirect('/machines');

    expect(Machine::count())->toBe(0);
});

it('logs downtime when the machine status changes', function () {
    Carbon::setTestNow('2026-11-20 08:00');
    $machine = Machine::factory()->create();
    expect($machine->downtimes()->count())->toBe(0);

    $machine->update(['status' => MachineStatus::Down]);

    Carbon::setTestNow('2026-11-20 09:30');
    $machine->update(['status' => MachineStatus::Maintenance]);

    Carbon::setTestNow('2026-11-20 10:00');
    $machine->update(['status' => MachineStatus::Running]);

    $stops = $machine->downtimes()->orderBy('started_at')->get();

    expect($stops)->toHaveCount(2)
        ->and($stops[0]->type)->toBe(MachineStatus::Down)
        ->and($stops[0]->started_at->diffInMinutes($stops[0]->ended_at))->toEqual(90)
        ->and($stops[1]->type)->toBe(MachineStatus::Maintenance)
        ->and($stops[1]->started_at->diffInMinutes($stops[1]->ended_at))->toEqual(30)
        ->and($machine->downtimes()->whereNull('ended_at')->exists())->toBeFalse();
});

it('shows machine details with downtime of the last 30 days', function () {
    Carbon::setTestNow('2026-11-28 12:00');
    $machine = Machine::factory()->create();
    $machine->downtimes()->create(['type' => 'down', 'started_at' => '2026-11-27 08:00', 'ended_at' => '2026-11-27 10:00']);
    $machine->downtimes()->create(['type' => 'down', 'started_at' => '2026-09-01 08:00', 'ended_at' => '2026-09-01 10:00']);

    $this->actingAs(User::factory()->create())
        ->get("/machines/{$machine->id}")
        ->assertInertia(fn (Assert $page) => $page
            ->component('machines/show')
            ->where('downtimeMinutes30d', 120)
            ->has('downtimes', 1)
            ->where('can.update', false));
});
