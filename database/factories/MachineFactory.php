<?php

namespace Database\Factories;

use App\Enums\MachineStatus;
use App\Models\Machine;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Machine>
 */
class MachineFactory extends Factory
{
    public function definition(): array
    {
        $type = fake()->randomElement([
            ['CNC', 'CNC Machining Center', 'CNC Machining Shop', 'Haas'],
            ['INJ', 'Injection Molding Machine', 'Injection Molding Bay', 'Sumitomo'],
            ['SMT', 'Pick & Place Machine', 'SMT Line 1', 'Yamaha'],
            ['UTL', 'Air Compressor', 'Utility Room', 'Atlas Copco'],
            ['WLD', 'Robotic Welding Cell', 'Fabrication Bay', 'Fanuc'],
        ]);

        return [
            'code' => $type[0].'-'.fake()->unique()->numberBetween(100, 999),
            'name' => $type[1],
            'location' => $type[2],
            'manufacturer' => $type[3],
            'status' => MachineStatus::Running,
        ];
    }

    public function down(): static
    {
        return $this->state(fn () => ['status' => MachineStatus::Down]);
    }

    public function underMaintenance(): static
    {
        return $this->state(fn () => ['status' => MachineStatus::Maintenance]);
    }
}
