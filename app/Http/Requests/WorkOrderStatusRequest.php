<?php

namespace App\Http\Requests;

use App\Enums\MachineStatus;
use App\Enums\WorkOrderStatus;
use App\Models\WorkOrder;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WorkOrderStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('updateStatus', $this->route('work_order'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var WorkOrder $workOrder */
        $workOrder = $this->route('work_order');

        return [
            'status' => [
                'required',
                Rule::enum(WorkOrderStatus::class),
                function (string $attribute, mixed $value, Closure $fail) use ($workOrder) {
                    $to = WorkOrderStatus::tryFrom((string) $value);

                    if ($to && ! $workOrder->status->canTransitionTo($to)) {
                        $fail(__('A work order that is :from cannot move to :to.', ['from' => __($workOrder->status->label()), 'to' => __($to->label())]));
                    }
                },
            ],
            'note' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'machine_status' => ['nullable', Rule::enum(MachineStatus::class)],
        ];
    }
}
