<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Enums\WorkOrderPriority;
use App\Models\PreventiveSchedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreventiveScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $schedule = $this->route('preventive_schedule');

        return $schedule instanceof PreventiveSchedule
            ? $this->user()->can('update', $schedule)
            : $this->user()->can('create', PreventiveSchedule::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'machine_id' => ['required', 'integer', Rule::exists('machines', 'id')],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'interval_days' => ['required', 'integer', 'min:1', 'max:3650'],
            'next_due_date' => ['required', 'date'],
            'assigned_to' => [
                'nullable', 'integer',
                Rule::exists('users', 'id')->where('role', UserRole::Technician->value),
            ],
            'priority' => ['required', Rule::enum(WorkOrderPriority::class)],
            'is_active' => ['boolean'],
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
            'interval_days' => __('interval'),
            'next_due_date' => __('next due date'),
        ];
    }
}
