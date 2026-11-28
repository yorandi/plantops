<?php

namespace App\Http\Controllers;

use App\Actions\GeneratePreventiveWorkOrders;
use App\Http\Requests\PreventiveScheduleRequest;
use App\Models\Machine;
use App\Models\PreventiveSchedule;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PreventiveScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        $schedules = PreventiveSchedule::query()
            ->with(['machine:id,code,name', 'assignee:id,name'])
            ->orderByDesc('is_active')
            ->orderBy('next_due_date')
            ->get();

        return Inertia::render('preventive-schedules/index', [
            'schedules' => $schedules,
            'can' => [
                'create' => $request->user()->can('create', PreventiveSchedule::class),
                'manage' => $request->user()->can('generate', PreventiveSchedule::class),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', PreventiveSchedule::class);

        return Inertia::render('preventive-schedules/create', [
            ...$this->formOptions(),
            'defaults' => ['machine_id' => $request->integer('machine') ?: null],
        ]);
    }

    public function store(PreventiveScheduleRequest $request): RedirectResponse
    {
        PreventiveSchedule::create($request->validated());

        return to_route('preventive-schedules.index')->with('success', __('Preventive schedule added.'));
    }

    public function edit(PreventiveSchedule $preventiveSchedule): Response
    {
        Gate::authorize('update', $preventiveSchedule);

        return Inertia::render('preventive-schedules/edit', [
            ...$this->formOptions(),
            'schedule' => $preventiveSchedule,
        ]);
    }

    public function update(PreventiveScheduleRequest $request, PreventiveSchedule $preventiveSchedule): RedirectResponse
    {
        $preventiveSchedule->update($request->validated());

        return to_route('preventive-schedules.index')->with('success', __('Preventive schedule updated.'));
    }

    public function destroy(PreventiveSchedule $preventiveSchedule): RedirectResponse
    {
        Gate::authorize('delete', $preventiveSchedule);

        $preventiveSchedule->delete();

        return to_route('preventive-schedules.index')->with('success', __('Preventive schedule deleted. Its past work orders are kept.'));
    }

    /**
     * Run the same generator the scheduler runs, for schedules due today.
     */
    public function generate(GeneratePreventiveWorkOrders $generate): RedirectResponse
    {
        Gate::authorize('generate', PreventiveSchedule::class);

        $result = $generate->handle();
        $created = count($result['created']);
        $skipped = count($result['skipped']);

        $message = match (true) {
            $created === 0 && $skipped === 0 => __('Nothing is due right now.'),
            $skipped > 0 => __(':created preventive work order(s) created, :skipped skipped because the previous one is still open.', compact('created', 'skipped')),
            default => __(':created preventive work order(s) created.', compact('created')),
        };

        return back()->with('success', $message);
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'machines' => Machine::orderBy('code')->get(['id', 'code', 'name']),
            'technicians' => User::technicians()->orderBy('name')->get(['id', 'name']),
        ];
    }
}
