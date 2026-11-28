<?php

use App\Enums\MachineStatus;
use App\Enums\WorkOrderStatus;
use App\Models\Machine;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->machine = Machine::factory()->create();
    $this->technician = User::factory()->technician()->create();
    $this->supervisor = User::factory()->supervisor()->create();
});

function workOrderPayload(array $overrides = []): array
{
    return [
        'title' => 'Hydraulic oil leak',
        'description' => 'Oil under the main pump.',
        'machine_id' => test()->machine->id,
        'assigned_to' => test()->technician->id,
        'type' => 'corrective',
        'priority' => 'high',
        'due_date' => now()->addDay()->toDateString(),
        'notes' => null,
        ...$overrides,
    ];
}

it('lets anyone report a problem and starts the status history', function () {
    $reporter = User::factory()->technician()->create();

    $this->actingAs($reporter)
        ->post('/work-orders', workOrderPayload())
        ->assertRedirect();

    $workOrder = WorkOrder::sole();

    expect($workOrder->status)->toBe(WorkOrderStatus::Open)
        ->and($workOrder->created_by)->toBe($reporter->id)
        ->and($workOrder->number)->toBe('WO-'.str_pad((string) $workOrder->id, 5, '0', STR_PAD_LEFT))
        ->and($workOrder->statusChanges)->toHaveCount(1)
        ->and($workOrder->statusChanges[0]->to_status)->toBe(WorkOrderStatus::Open)
        ->and($workOrder->statusChanges[0]->changed_by)->toBe($reporter->id);
});

it('validates work orders', function () {
    $this->actingAs($this->supervisor);

    $this->post('/work-orders', workOrderPayload(['title' => '']))->assertSessionHasErrors('title');
    $this->post('/work-orders', workOrderPayload(['machine_id' => 999]))->assertSessionHasErrors('machine_id');
    $this->post('/work-orders', workOrderPayload(['priority' => 'urgent']))->assertSessionHasErrors('priority');
    // Only technicians can be assigned.
    $this->post('/work-orders', workOrderPayload(['assigned_to' => $this->supervisor->id]))->assertSessionHasErrors('assigned_to');
});

it('lets supervisors edit and delete work orders but not technicians', function () {
    $workOrder = WorkOrder::factory()->for($this->machine)->create(['assigned_to' => $this->technician->id]);

    $this->actingAs($this->technician);
    $this->get("/work-orders/{$workOrder->id}/edit")->assertForbidden();
    $this->put("/work-orders/{$workOrder->id}", workOrderPayload())->assertForbidden();
    $this->delete("/work-orders/{$workOrder->id}")->assertForbidden();

    $this->actingAs($this->supervisor);
    $this->put("/work-orders/{$workOrder->id}", workOrderPayload(['title' => 'Updated title']))->assertRedirect();
    expect($workOrder->fresh()->title)->toBe('Updated title');

    $this->delete("/work-orders/{$workOrder->id}")->assertRedirect('/work-orders');
    expect(WorkOrder::count())->toBe(0);
});

it('takes a work order from open to done and records every step', function () {
    Carbon::setTestNow('2026-11-28 07:00');
    $workOrder = WorkOrder::factory()->for($this->machine)->create(['assigned_to' => $this->technician->id]);
    $this->actingAs($this->technician);

    Carbon::setTestNow('2026-11-28 08:00');
    $this->patch("/work-orders/{$workOrder->id}/status", ['status' => 'in_progress', 'note' => 'On site'])
        ->assertSessionHasNoErrors();

    Carbon::setTestNow('2026-11-28 10:30');
    $this->patch("/work-orders/{$workOrder->id}/status", ['status' => 'done', 'notes' => 'Seal replaced'])
        ->assertSessionHasNoErrors();

    $workOrder->refresh();

    expect($workOrder->status)->toBe(WorkOrderStatus::Done)
        ->and($workOrder->notes)->toBe('Seal replaced')
        ->and($workOrder->started_at->format('H:i'))->toBe('08:00')
        ->and($workOrder->completed_at->format('H:i'))->toBe('10:30')
        ->and($workOrder->statusChanges->pluck('to_status')->all())->toBe([WorkOrderStatus::Open, WorkOrderStatus::InProgress, WorkOrderStatus::Done])
        ->and($workOrder->statusChanges[1]->note)->toBe('On site')
        ->and($workOrder->statusChanges[2]->changed_by)->toBe($this->technician->id);
});

it('rejects status jumps that skip a step', function () {
    $workOrder = WorkOrder::factory()->for($this->machine)->create(['assigned_to' => $this->technician->id]);

    $this->actingAs($this->technician)
        ->patch("/work-orders/{$workOrder->id}/status", ['status' => 'done'])
        ->assertSessionHasErrors('status');

    expect($workOrder->fresh()->status)->toBe(WorkOrderStatus::Open);
});

it('only lets the assigned technician or a supervisor change the status', function () {
    $workOrder = WorkOrder::factory()->for($this->machine)->create(['assigned_to' => $this->technician->id]);

    $this->actingAs(User::factory()->technician()->create())
        ->patch("/work-orders/{$workOrder->id}/status", ['status' => 'in_progress'])
        ->assertForbidden();

    $this->actingAs($this->supervisor)
        ->patch("/work-orders/{$workOrder->id}/status", ['status' => 'in_progress'])
        ->assertSessionHasNoErrors();

    expect($workOrder->fresh()->status)->toBe(WorkOrderStatus::InProgress);
});

it('can bring the machine back to running when the work is done', function () {
    $this->machine->update(['status' => MachineStatus::Down]);
    $workOrder = WorkOrder::factory()->for($this->machine)->create(['assigned_to' => $this->technician->id]);
    $workOrder->transitionTo(WorkOrderStatus::InProgress, $this->technician);

    $this->actingAs($this->technician)
        ->patch("/work-orders/{$workOrder->id}/status", ['status' => 'done', 'machine_status' => 'running'])
        ->assertSessionHasNoErrors();

    expect($this->machine->fresh()->status)->toBe(MachineStatus::Running)
        ->and($this->machine->downtimes()->whereNull('ended_at')->exists())->toBeFalse();
});

it('filters overdue and assigned work orders', function () {
    WorkOrder::factory()->for($this->machine)->overdue()->create(['title' => 'Late job']);
    WorkOrder::factory()->for($this->machine)->create(['title' => 'My job', 'assigned_to' => $this->technician->id]);
    $done = WorkOrder::factory()->for($this->machine)->overdue()->create(['title' => 'Late but done']);
    $done->transitionTo(WorkOrderStatus::InProgress);
    $done->transitionTo(WorkOrderStatus::Done);

    $this->actingAs($this->technician);

    $this->get('/work-orders?scope=overdue')
        ->assertInertia(fn (Assert $page) => $page
            ->component('work-orders/index')
            ->has('workOrders.data', 1)
            ->where('workOrders.data.0.title', 'Late job')
            ->where('workOrders.data.0.is_overdue', true));

    $this->get('/work-orders?scope=mine')
        ->assertInertia(fn (Assert $page) => $page->has('workOrders.data', 1)->where('workOrders.data.0.title', 'My job'));
});

it('shows a work order with its permissions', function () {
    $workOrder = WorkOrder::factory()->for($this->machine)->create(['assigned_to' => $this->technician->id]);

    $this->actingAs($this->technician)
        ->get("/work-orders/{$workOrder->id}")
        ->assertInertia(fn (Assert $page) => $page
            ->component('work-orders/show')
            ->where('can.updateStatus', true)
            ->where('can.update', false)
            ->has('workOrder.status_changes', 1)
            ->has('nextStatuses', 1));
});

it('searches work orders by title regardless of case, or by number', function () {
    $pump = WorkOrder::factory()->for($this->machine)->create(['title' => 'Hydraulic Pump leak']);
    WorkOrder::factory()->for($this->machine)->create(['title' => 'Conveyor belt slipping']);

    $this->actingAs($this->technician);

    $this->get('/work-orders?search=pump')
        ->assertInertia(fn (Assert $page) => $page->has('workOrders.data', 1)->where('workOrders.data.0.id', $pump->id));

    $this->get('/work-orders?search='.$pump->number)
        ->assertInertia(fn (Assert $page) => $page->has('workOrders.data', 1)->where('workOrders.data.0.id', $pump->id));
});
