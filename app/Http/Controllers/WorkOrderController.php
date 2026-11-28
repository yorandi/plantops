<?php

namespace App\Http\Controllers;

use App\Enums\WorkOrderPriority;
use App\Enums\WorkOrderStatus;
use App\Http\Requests\WorkOrderRequest;
use App\Models\Machine;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class WorkOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status', 'priority', 'machine', 'scope']);

        $workOrders = WorkOrder::query()
            ->with(['machine:id,code,name', 'assignee:id,name'])
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(function ($q) use ($search) {
                // whereLike is case-insensitive on every driver (ILIKE on Postgres).
                $q->whereLike('title', "%{$search}%");

                // "WO-00012" or "12" finds work order #12.
                if (preg_match('/^(?:WO-?)?0*(\d+)$/i', trim($search), $m)) {
                    $q->orWhere('id', (int) $m[1]);
                }
            }))
            ->when(WorkOrderStatus::tryFrom($filters['status'] ?? ''), fn ($q, $status) => $q->where('status', $status))
            ->when(WorkOrderPriority::tryFrom($filters['priority'] ?? ''), fn ($q, $priority) => $q->where('priority', $priority))
            ->when($filters['machine'] ?? null, fn ($q, $machine) => $q->where('machine_id', $machine))
            ->when(($filters['scope'] ?? null) === 'overdue', fn ($q) => $q->overdue())
            ->when(($filters['scope'] ?? null) === 'mine', fn ($q) => $q->where('assigned_to', $request->user()->id))
            ->orderByRaw("case status when 'open' then 0 when 'in_progress' then 1 else 2 end")
            ->orderByRaw("case priority when 'critical' then 0 when 'high' then 1 when 'medium' then 2 else 3 end")
            ->orderBy('due_date')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('work-orders/index', [
            'workOrders' => $workOrders,
            'filters' => $filters,
            'machines' => Machine::orderBy('code')->get(['id', 'code', 'name']),
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('work-orders/create', [
            ...$this->formOptions(),
            'defaults' => ['machine_id' => $request->integer('machine') ?: null],
        ]);
    }

    public function store(WorkOrderRequest $request): RedirectResponse
    {
        $workOrder = WorkOrder::create([
            ...$request->validated(),
            'created_by' => $request->user()->id,
        ]);

        return to_route('work-orders.show', $workOrder)->with('success', __(':number created.', ['number' => $workOrder->number]));
    }

    public function show(Request $request, WorkOrder $workOrder): Response
    {
        $workOrder->load([
            'machine',
            'assignee:id,name',
            'creator:id,name',
            'preventiveSchedule:id,title,interval_days',
            'statusChanges.changedBy:id,name',
        ]);

        return Inertia::render('work-orders/show', [
            'workOrder' => $workOrder,
            'can' => [
                'update' => $request->user()->can('update', $workOrder),
                'updateStatus' => $request->user()->can('updateStatus', $workOrder),
                'delete' => $request->user()->can('delete', $workOrder),
            ],
            'nextStatuses' => collect($workOrder->status->allowedTransitions())->map(fn (WorkOrderStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ]),
        ]);
    }

    public function edit(WorkOrder $workOrder): Response
    {
        Gate::authorize('update', $workOrder);

        return Inertia::render('work-orders/edit', [
            ...$this->formOptions(),
            'workOrder' => $workOrder,
        ]);
    }

    public function update(WorkOrderRequest $request, WorkOrder $workOrder): RedirectResponse
    {
        $workOrder->update($request->validated());

        return to_route('work-orders.show', $workOrder)->with('success', __(':number updated.', ['number' => $workOrder->number]));
    }

    public function destroy(WorkOrder $workOrder): RedirectResponse
    {
        Gate::authorize('delete', $workOrder);

        $workOrder->delete();

        return to_route('work-orders.index')->with('success', __(':number deleted.', ['number' => $workOrder->number]));
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'machines' => Machine::orderBy('code')->get(['id', 'code', 'name', 'status']),
            'technicians' => User::technicians()->orderBy('name')->get(['id', 'name']),
        ];
    }
}
