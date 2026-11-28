<?php

namespace App\Http\Requests;

use App\Enums\MachineStatus;
use App\Models\Machine;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MachineRequest extends FormRequest
{
    public function authorize(): bool
    {
        $machine = $this->route('machine');

        return $machine instanceof Machine
            ? $this->user()->can('update', $machine)
            : $this->user()->can('create', Machine::class);
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('code')) {
            $this->merge(['code' => strtoupper(trim((string) $this->input('code')))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'code' => [
                'required', 'string', 'max:30', 'regex:/^[A-Z0-9][A-Z0-9\-]*$/',
                Rule::unique('machines', 'code')->ignore($this->route('machine')),
            ],
            'name' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'manufacturer' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::enum(MachineStatus::class)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.regex' => __('Use letters, numbers and dashes only, e.g. CNC-01.'),
        ];
    }
}
