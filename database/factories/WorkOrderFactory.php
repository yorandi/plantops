<?php

namespace Database\Factories;

use App\Enums\WorkOrderPriority;
use App\Enums\WorkOrderType;
use App\Models\Machine;
use App\Models\WorkOrder;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WorkOrder>
 */
class WorkOrderFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->randomElement([
                'Abnormal noise from gearbox',
                'Conveyor belt slipping',
                'Hydraulic oil leak',
                'Sensor not detecting parts',
                'Overheating motor',
            ]),
            'description' => fake()->sentence(12),
            'machine_id' => Machine::factory(),
            'assigned_to' => null,
            'created_by' => null,
            'type' => WorkOrderType::Corrective,
            'priority' => fake()->randomElement(WorkOrderPriority::cases()),
            'due_date' => today()->addDays(fake()->numberBetween(1, 7)),
        ];
    }

    public function overdue(): static
    {
        return $this->state(fn () => ['due_date' => today()->subDays(2)]);
    }
}
