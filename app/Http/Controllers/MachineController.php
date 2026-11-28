<?php

namespace App\Http\Controllers;

use App\Enums\MachineStatus;
use App\Enums\WorkOrderStatus;
use App\Http\Requests\MachineRequest;
use App\Models\Machine;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MachineController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status']);

        $machines = Machine::query()
            ->withCount(['workOrders as open_work_orders_count' => fn ($q) => $q->where('status', '!=', WorkOrderStatus::Done)])
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(fn ($q) => $q
                ->where('code', 'like', "%{$search}%")
                ->orWhere('name', 'like', "%{$search}%")
                ->orWhere('location', 'like', "%{$search}%")))
            ->when(MachineStatus::tryFrom($filters['status'] ?? ''), fn ($q, $status) => $q->where('status', $status))
            ->orderBy('code')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('machines/index', [
            'machines' => $machines,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Machine::class);

        return Inertia::render('machines/create');
    }

    public function store(MachineRequest $request): RedirectResponse
    {
        $machine = Machine::create($request->validated());

        return to_route('machines.show', $machine)->with('success', __('Machine :code added.', ['code' => $machine->code]));
    }

    public function show(Request $request, Machine $machine): Response
    {
        $from = now()->subDays(30);

        $downtimes = $machine->downtimes()
            ->where(fn ($q) => $q->whereNull('ended_at')->orWhere('ended_at', '>=', $from))
            ->latest('started_at')
            ->get();

        return Inertia::render('machines/show', [
            'machine' => $machine,
            'can' => [
                'update' => $request->user()->can('update', $machine),
                'delete' => $request->user()->can('delete', $machine),
            ],
            'openWorkOrders' => $machine->workOrders()
                ->with('assignee:id,name')
                ->where('status', '!=', WorkOrderStatus::Done)
                ->orderBy('due_date')
                ->get(),
            'recentWorkOrders' => $machine->workOrders()
                ->with('assignee:id,name')
                ->where('status', WorkOrderStatus::Done)
                ->latest('completed_at')
                ->limit(5)
                ->get(),
            'schedules' => $machine->preventiveSchedules()->with('assignee:id,name')->orderBy('next_due_date')->get(),
            'downtimes' => $downtimes->take(10)->values(),
            'downtimeMinutes30d' => $downtimes->sum(fn ($d) => $d->minutesWithin($from, now())),
        ]);
    }

    public function edit(Machine $machine): Response
    {
        Gate::authorize('update', $machine);

        return Inertia::render('machines/edit', [
            'machine' => $machine,
        ]);
    }

    public function update(MachineRequest $request, Machine $machine): RedirectResponse
    {
        $machine->update($request->validated());

        return to_route('machines.show', $machine)->with('success', __('Machine :code updated.', ['code' => $machine->code]));
    }

    public function destroy(Machine $machine): RedirectResponse
    {
        Gate::authorize('delete', $machine);

        $machine->delete();

        return to_route('machines.index')->with('success', __('Machine :code deleted.', ['code' => $machine->code]));
    }
}
