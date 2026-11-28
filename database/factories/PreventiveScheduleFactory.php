<?php

namespace Database\Factories;

use App\Enums\WorkOrderPriority;
use App\Models\Machine;
use App\Models\PreventiveSchedule;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PreventiveSchedule>
 */
class PreventiveScheduleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'machine_id' => Machine::factory(),
            'title' => fake()->randomElement([
                'Lubrication & grease points check',
                'Replace air filter',
                'Hydraulic oil level & leak inspection',
                'Belt tension & alignment check',
                'Electrical panel thermal scan',
            ]),
            'description' => null,
            'interval_days' => fake()->randomElement([7, 14, 30, 90]),
            'next_due_date' => today()->addDays(fake()->numberBetween(1, 30)),
            'assigned_to' => null,
            'priority' => WorkOrderPriority::Medium,
            'is_active' => true,
        ];
    }

    public function due(): static
    {
        return $this->state(fn () => ['next_due_date' => today()]);
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['is_active' => false]);
    }
}
