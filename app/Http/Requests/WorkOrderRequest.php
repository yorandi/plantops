<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Enums\WorkOrderPriority;
use App\Enums\WorkOrderType;
use App\Models\WorkOrder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WorkOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        $workOrder = $this->route('work_order');

        return $workOrder instanceof WorkOrder
            ? $this->user()->can('update', $workOrder)
            : $this->user()->can('create', WorkOrder::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'machine_id' => ['required', 'integer', Rule::exists('machines', 'id')],
            'assigned_to' => [
                'nullable', 'integer',
                Rule::exists('users', 'id')->where('role', UserRole::Technician->value),
            ],
            'type' => ['required', Rule::enum(WorkOrderType::class)],
            'priority' => ['required', Rule::enum(WorkOrderPriority::class)],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'machine_id' => __('machine'),
            'assigned_to' => __('technician'),
        ];
    }
}
