<?php

namespace App\Http\Controllers;

use App\Enums\MachineStatus;
use App\Enums\WorkOrderStatus;
use App\Http\Requests\WorkOrderStatusRequest;
use App\Models\WorkOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class WorkOrderStatusController extends Controller
{
    /**
     * Move a work order to its next status. The technician can update the
     * machine status in the same step (e.g. back to running when done), which
     * also closes the downtime record.
     */
    public function __invoke(WorkOrderStatusRequest $request, WorkOrder $workOrder): RedirectResponse
    {
        $data = $request->validated();
        $to = WorkOrderStatus::from($data['status']);

        DB::transaction(function () use ($request, $workOrder, $data, $to) {
            if (array_key_exists('notes', $data)) {
                $workOrder->notes = $data['notes'];
            }

            $workOrder->transitionTo($to, $request->user(), $data['note'] ?? null);

            if (! empty($data['machine_status'])) {
                $workOrder->machine->update(['status' => MachineStatus::from($data['machine_status'])]);
            }
        });

        return back()->with('success', __(':number is now :status.', ['number' => $workOrder->number, 'status' => __($to->label())]));
    }
}
