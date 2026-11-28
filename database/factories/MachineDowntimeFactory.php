<?php

namespace Database\Factories;

use App\Enums\MachineStatus;
use App\Models\Machine;
use App\Models\MachineDowntime;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MachineDowntime>
 */
class MachineDowntimeFactory extends Factory
{
    public function definition(): array
    {
        $start = fake()->dateTimeBetween('-30 days', '-1 day');

        return [
            'machine_id' => Machine::factory(),
            'type' => MachineStatus::Down,
            'started_at' => $start,
            'ended_at' => (clone $start)->modify('+'.fake()->numberBetween(30, 480).' minutes'),
        ];
    }
}
