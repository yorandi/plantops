<?php

namespace App\Http\Controllers;

use App\Enums\MachineStatus;
use App\Enums\WorkOrderStatus;
use App\Models\Machine;
use App\Models\MachineDowntime;
use App\Models\PreventiveSchedule;
use App\Models\WorkOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const DOWNTIME_WINDOW_DAYS = 30;

    public function __invoke(Request $request): Response
    {
        $to = now();
        $from = $to->copy()->subDays(self::DOWNTIME_WINDOW_DAYS);
        $machineCount = Machine::count();
        $downtimeByMachine = $this->downtimeByMachine($from, $to);
        $totalDowntime = $downtimeByMachine->sum('total_minutes');

        return Inertia::render('dashboard', [
            'stats' => [
                'machines' => $machineCount,
                'running' => Machine::where('status', MachineStatus::Running)->count(),
                'down' => Machine::where('status', MachineStatus::Down)->count(),
                'maintenance' => Machine::where('status', MachineStatus::Maintenance)->count(),
                'openWorkOrders' => WorkOrder::where('status', '!=', WorkOrderStatus::Done)->count(),
                'overdueWorkOrders' => WorkOrder::overdue()->count(),
                'myOpenWorkOrders' => WorkOrder::where('assigned_to', $request->user()->id)->where('status', '!=', WorkOrderStatus::Done)->count(),
                'availability' => $machineCount > 0
                    ? round(100 - $totalDowntime / ($machineCount * self::DOWNTIME_WINDOW_DAYS * 24 * 60) * 100, 1)
                    : null,
            ],
            'stoppedMachines' => Machine::query()
                ->where('status', '!=', MachineStatus::Running)
                ->with(['currentDowntime', 'workOrders' => fn ($q) => $q
                    ->where('status', '!=', WorkOrderStatus::Done)
                    ->with('assignee:id,name')
                    ->orderByRaw("case priority when 'critical' then 0 when 'high' then 1 when 'medium' then 2 else 3 end")])
                ->get()
                ->sortByDesc(fn (Machine $m) => [$m->status === MachineStatus::Down, -($m->currentDowntime?->started_at?->timestamp ?? 0)])
                ->values()
                ->map(fn (Machine $m) => [
                    'id' => $m->id,
                    'code' => $m->code,
                    'name' => $m->name,
                    'location' => $m->location,
                    'status' => $m->status,
                    'since' => $m->currentDowntime?->started_at,
                    'work_order' => $m->workOrders->first()?->only(['id', 'number', 'title', 'status', 'priority', 'assignee']),
                ]),
            'overdueWorkOrders' => WorkOrder::overdue()
                ->with(['machine:id,code,name', 'assignee:id,name'])
                ->orderBy('due_date')
                ->limit(8)
                ->get(),
            'downtimeByMachine' => $downtimeByMachine->take(10)->values(),
            'totalDowntimeMinutes' => $totalDowntime,
            'upcomingPreventive' => PreventiveSchedule::query()
                ->where('is_active', true)
                ->whereDate('next_due_date', '<=', today()->addDays(7))
                ->with(['machine:id,code,name', 'assignee:id,name'])
                ->orderBy('next_due_date')
                ->limit(6)
                ->get(),
            'windowDays' => self::DOWNTIME_WINDOW_DAYS,
        ]);
    }

    /**
     * Downtime per machine inside the window, split into unplanned (down)
     * and planned (maintenance) minutes. Stops that started before the
     * window or are still open are clipped to it.
     *
     * @return Collection<int, array<string, mixed>>
     */
    private function downtimeByMachine(\DateTimeInterface $from, \DateTimeInterface $to): Collection
    {
        return MachineDowntime::query()
            ->with('machine:id,code,name')
            ->where('started_at', '<=', $to)
            ->where(fn ($q) => $q->whereNull('ended_at')->orWhere('ended_at', '>=', $from))
            ->get()
            ->groupBy('machine_id')
            ->map(function (Collection $stops) use ($from, $to) {
                $unplanned = $stops->where('type', MachineStatus::Down)->sum(fn (MachineDowntime $d) => $d->minutesWithin($from, $to));
                $planned = $stops->where('type', MachineStatus::Maintenance)->sum(fn (MachineDowntime $d) => $d->minutesWithin($from, $to));
                $machine = $stops->first()->machine;

                return [
                    'machine_id' => $machine->id,
                    'code' => $machine->code,
                    'name' => $machine->name,
                    'unplanned_minutes' => $unplanned,
                    'planned_minutes' => $planned,
                    'total_minutes' => $unplanned + $planned,
                    'stops' => $stops->count(),
                ];
            })
            ->filter(fn (array $row) => $row['total_minutes'] > 0)
            ->sortByDesc('total_minutes')
            ->values();
    }
}
