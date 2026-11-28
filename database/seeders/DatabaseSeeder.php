<?php

namespace Database\Seeders;

use App\Enums\MachineStatus;
use App\Enums\WorkOrderPriority;
use App\Enums\WorkOrderStatus;
use App\Enums\WorkOrderType;
use App\Models\Machine;
use App\Models\MachineDowntime;
use App\Models\PreventiveSchedule;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Demo data for an electronics & metal parts plant in an industrial estate:
 * SMT lines, injection molding, CNC machining, fabrication and utilities.
 * All accounts use the password "password".
 */
class DatabaseSeeder extends Seeder
{
    /** @var Collection<string, Machine> */
    private Collection $machines;

    /** @var Collection<int, User> */
    private Collection $technicians;

    private User $supervisor;

    public function run(): void
    {
        $this->seedUsers();
        $this->seedMachines();
        $this->seedDowntimeHistory();
        $schedules = $this->seedPreventiveSchedules();
        $this->seedWorkOrders($schedules);
    }

    private function seedUsers(): void
    {
        User::factory()->admin()->create([
            'name' => 'Plant Admin',
            'email' => 'admin@plantops.test',
        ]);

        $this->supervisor = User::factory()->supervisor()->create([
            'name' => 'Hendra Wijaya',
            'email' => 'supervisor@plantops.test',
        ]);

        $this->technicians = collect([
            ['Budi Santoso', 'budi@plantops.test'],
            ['Rina Wulandari', 'rina@plantops.test'],
            ['Agus Pratama', 'agus@plantops.test'],
            ['Dewi Lestari', 'dewi@plantops.test'],
        ])->map(fn (array $tech) => User::factory()->technician()->create([
            'name' => $tech[0],
            'email' => $tech[1],
        ]));
    }

    private function seedMachines(): void
    {
        $rows = [
            ['SMT-01', 'Pick & Place Machine YSM20R', 'SMT Line 1', 'Yamaha', MachineStatus::Running],
            ['SMT-02', 'Reflow Oven 10-Zone', 'SMT Line 1', 'Heller', MachineStatus::Running],
            ['SMT-03', 'Solder Paste Printer', 'SMT Line 2', 'ASM DEK', MachineStatus::Maintenance],
            ['SMT-04', 'AOI Inspection Machine', 'SMT Line 2', 'Koh Young', MachineStatus::Running],
            ['INJ-01', 'Injection Molding 180T', 'Injection Molding Bay', 'Sumitomo', MachineStatus::Running],
            ['INJ-02', 'Injection Molding 250T', 'Injection Molding Bay', 'Haitian', MachineStatus::Down],
            ['CNC-01', 'Vertical Machining Center VF-2', 'CNC Machining Shop', 'Haas', MachineStatus::Running],
            ['CNC-02', 'CNC Turning Center QT-200', 'CNC Machining Shop', 'Mazak', MachineStatus::Down],
            ['WLD-01', 'Robotic Welding Cell', 'Fabrication Bay', 'Fanuc', MachineStatus::Running],
            ['CRN-01', 'Overhead Crane 10T', 'Fabrication Bay', 'Konecranes', MachineStatus::Running],
            ['UTL-01', 'Screw Air Compressor 75 kW', 'Utility Room', 'Atlas Copco', MachineStatus::Running],
            ['UTL-02', 'Water-Cooled Chiller 200 RT', 'Utility Room', 'Trane', MachineStatus::Running],
            ['UTL-03', 'Diesel Generator 1000 kVA', 'Utility Room', 'Cummins', MachineStatus::Running],
            ['WHS-01', 'Electric Forklift 2.5T', 'Warehouse', 'Toyota', MachineStatus::Running],
        ];

        // Created quietly: the downtime history below is written by hand with
        // realistic start times instead of "now".
        $this->machines = collect($rows)->mapWithKeys(fn (array $row) => [
            $row[0] => Machine::factory()->createQuietly([
                'code' => $row[0],
                'name' => $row[1],
                'location' => $row[2],
                'manufacturer' => $row[3],
                'status' => $row[4],
            ]),
        ]);
    }

    private function seedDowntimeHistory(): void
    {
        // [machine, days ago, start hour, minutes, type]
        $stops = [
            ['INJ-02', 26, 8, 190, MachineStatus::Down],
            ['INJ-02', 17, 14, 320, MachineStatus::Down],
            ['INJ-02', 9, 22, 145, MachineStatus::Down],
            ['INJ-02', 4, 10, 240, MachineStatus::Maintenance],
            ['CNC-02', 21, 9, 95, MachineStatus::Down],
            ['CNC-02', 12, 13, 210, MachineStatus::Down],
            ['CNC-02', 5, 7, 60, MachineStatus::Maintenance],
            ['SMT-01', 10, 15, 75, MachineStatus::Down],
            ['SMT-01', 24, 9, 120, MachineStatus::Maintenance],
            ['SMT-02', 13, 8, 180, MachineStatus::Maintenance],
            ['SMT-03', 19, 16, 55, MachineStatus::Down],
            ['INJ-01', 6, 2, 410, MachineStatus::Down],
            ['INJ-01', 27, 10, 240, MachineStatus::Maintenance],
            ['CNC-01', 15, 11, 130, MachineStatus::Down],
            ['UTL-02', 20, 4, 260, MachineStatus::Down],
            ['UTL-01', 28, 8, 90, MachineStatus::Maintenance],
            ['WLD-01', 8, 19, 85, MachineStatus::Down],
            ['WHS-01', 11, 13, 45, MachineStatus::Down],
        ];

        foreach ($stops as [$code, $daysAgo, $hour, $minutes, $type]) {
            $start = now()->subDays($daysAgo)->setTime($hour, 0);

            MachineDowntime::create([
                'machine_id' => $this->machines[$code]->id,
                'type' => $type,
                'started_at' => $start,
                'ended_at' => $start->copy()->addMinutes($minutes),
            ]);
        }

        // Machines that are stopped right now have an open stop.
        $current = ['INJ-02' => 6, 'CNC-02' => 20, 'SMT-03' => 2];

        foreach ($current as $code => $hoursAgo) {
            MachineDowntime::create([
                'machine_id' => $this->machines[$code]->id,
                'type' => $this->machines[$code]->status,
                'started_at' => now()->subHours($hoursAgo),
                'ended_at' => null,
            ]);
        }
    }

    /**
     * @return Collection<string, PreventiveSchedule>
     */
    private function seedPreventiveSchedules(): Collection
    {
        // [key, machine, title, description, interval, next due (days from today), technician index, priority]
        $rows = [
            ['smt01-nozzle', 'SMT-01', 'Nozzle cleaning & feeder calibration', 'Clean all nozzles in ultrasonic bath, calibrate feeder pitch, check vacuum level.', 7, 2, 1, WorkOrderPriority::Medium],
            ['smt02-flux', 'SMT-02', 'Conveyor & flux collection cleaning', 'Clean flux trap and exhaust, check conveyor chain and rail width.', 14, -1, 1, WorkOrderPriority::Medium],
            ['inj01-hydraulic', 'INJ-01', 'Hydraulic oil & filter inspection', 'Check oil level and temperature, inspect for leaks, replace return filter if indicator is red.', 30, 9, 0, WorkOrderPriority::High],
            ['cnc01-spindle', 'CNC-01', 'Spindle lubrication & way cover cleaning', 'Top up way lube oil, clean chips from way covers, check coolant concentration (6-8%).', 7, 0, 2, WorkOrderPriority::Medium],
            ['utl01-filter', 'UTL-01', 'Air filter & oil level check', 'Replace intake air filter element, check oil level, drain condensate.', 30, 12, 3, WorkOrderPriority::Medium],
            ['utl01-oil', 'UTL-01', 'Compressor oil & oil separator change', 'Replace compressor oil, oil filter and separator element (every 4,000 running hours).', 90, 41, 3, WorkOrderPriority::High],
            ['utl03-loadtest', 'UTL-03', 'Generator monthly load test', 'Run genset at 50% load for 30 minutes, record voltage, frequency and coolant temperature.', 30, 26, 3, WorkOrderPriority::High],
            ['crn01-rope', 'CRN-01', 'Wire rope & brake inspection', 'Inspect wire rope for broken wires, test hoist brake and limit switches.', 30, 5, 2, WorkOrderPriority::Critical],
            ['whs01-battery', 'WHS-01', 'Battery water & brake check', 'Top up battery with distilled water, check brake and horn function.', 14, -2, 0, WorkOrderPriority::Low],
        ];

        return collect($rows)->mapWithKeys(fn (array $row) => [
            $row[0] => PreventiveSchedule::create([
                'machine_id' => $this->machines[$row[1]]->id,
                'title' => $row[2],
                'description' => $row[3],
                'interval_days' => $row[4],
                'next_due_date' => today()->addDays($row[5]),
                'assigned_to' => $this->technicians[$row[6]]->id,
                'priority' => $row[7],
                'is_active' => true,
            ]),
        ]);
    }

    /**
     * @param  Collection<string, PreventiveSchedule>  $schedules
     */
    private function seedWorkOrders(Collection $schedules): void
    {
        $orders = [
            // Corrective work
            [
                'machine' => 'INJ-02', 'title' => 'Hydraulic pump leaking, machine stopped',
                'description' => 'Operator reported oil puddle under the main pump and pressure dropping to 80 bar. Machine stopped to avoid damage.',
                'priority' => WorkOrderPriority::Critical, 'tech' => 0, 'created' => 0.25, 'due' => 0,
                'flow' => [[0.2, WorkOrderStatus::InProgress, 'Pump seal kit requested from store.']],
                'notes' => 'Main pump shaft seal worn. Spare seal kit available, replacement in progress.',
            ],
            [
                'machine' => 'CNC-02', 'title' => 'Spindle vibration and abnormal noise',
                'description' => 'High-pitched noise above 3,000 rpm, surface finish out of spec on part 7781-A.',
                'priority' => WorkOrderPriority::High, 'tech' => 2, 'created' => 0.8, 'due' => 1,
                'flow' => [],
            ],
            [
                'machine' => 'WLD-01', 'title' => 'Torch cable worn, replace',
                'description' => 'Insulation cracked near the wrist joint. Intermittent arc faults on night shift.',
                'priority' => WorkOrderPriority::Medium, 'tech' => 2, 'created' => 6, 'due' => 3,
                'flow' => [],
            ],
            [
                'machine' => 'SMT-04', 'title' => 'AOI false call rate too high',
                'description' => 'False call rate rose to 4% on board model PCB-220. Recalibrate camera and lighting.',
                'priority' => WorkOrderPriority::Low, 'tech' => 1, 'created' => 5, 'due' => 3,
                'flow' => [[1, WorkOrderStatus::InProgress, 'Waiting for calibration target from vendor.']],
            ],
            [
                'machine' => 'CRN-01', 'title' => 'Pendant control button unresponsive',
                'description' => 'East travel button needs several presses to respond.',
                'priority' => WorkOrderPriority::Medium, 'tech' => 3, 'created' => 1, 'due' => 6,
                'flow' => [],
            ],
            [
                'machine' => 'SMT-03', 'title' => 'Squeegee pressure inconsistent',
                'description' => 'Paste height measured 20% below target on the rear side of the stencil.',
                'priority' => WorkOrderPriority::High, 'tech' => 1, 'created' => 0.1, 'due' => 1,
                'flow' => [[0.05, WorkOrderStatus::InProgress, 'Machine set to maintenance, checking pressure regulator.']],
            ],
            [
                'machine' => 'INJ-01', 'title' => 'Heater band zone 3 failure',
                'description' => 'Barrel zone 3 cannot reach 230 C setpoint.',
                'priority' => WorkOrderPriority::High, 'tech' => 0, 'created' => 6.2, 'due' => 1,
                'flow' => [[0.1, WorkOrderStatus::InProgress, null], [0.3, WorkOrderStatus::Done, 'Heater band replaced, temperature stable.']],
                'notes' => 'Replaced 1 heater band 230V 800W. Thermocouple OK.',
            ],
            [
                'machine' => 'UTL-02', 'title' => 'Chiller high pressure alarm',
                'description' => 'HP alarm tripped at 04:10, chilled water supply rose to 12 C.',
                'priority' => WorkOrderPriority::Critical, 'tech' => 3, 'created' => 20, 'due' => 0,
                'flow' => [[0.05, WorkOrderStatus::InProgress, null], [0.2, WorkOrderStatus::Done, 'Condenser tubes cleaned, cooling tower fan belt replaced.']],
            ],
            [
                'machine' => 'SMT-01', 'title' => 'Feeder jam on lane 12',
                'description' => '0402 resistor feeder jamming every 20 minutes.',
                'priority' => WorkOrderPriority::Medium, 'tech' => 1, 'created' => 10, 'due' => 1,
                'flow' => [[0.1, WorkOrderStatus::InProgress, null], [0.15, WorkOrderStatus::Done, 'Feeder cover spring replaced.']],
            ],
            [
                'machine' => 'CNC-01', 'title' => 'Coolant pump low flow',
                'description' => 'Coolant barely reaching the tool, chips packing in pockets.',
                'priority' => WorkOrderPriority::Medium, 'tech' => 2, 'created' => 15, 'due' => 2,
                'flow' => [[0.5, WorkOrderStatus::InProgress, null], [1.2, WorkOrderStatus::Done, 'Suction strainer clogged, cleaned and coolant tank skimmed.']],
            ],
            [
                'machine' => 'WHS-01', 'title' => 'Forklift horn not working',
                'description' => 'Safety issue, horn silent when pressed.',
                'priority' => WorkOrderPriority::Low, 'tech' => 0, 'created' => 11, 'due' => 2,
                'flow' => [[0.2, WorkOrderStatus::InProgress, null], [0.3, WorkOrderStatus::Done, 'Loose connector at horn relay fixed.']],
            ],
            // Preventive work generated from schedules in the past
            [
                'schedule' => 'cnc01-spindle', 'tech' => 2, 'created' => 7, 'due' => 0,
                'flow' => [[0.1, WorkOrderStatus::InProgress, null], [0.15, WorkOrderStatus::Done, 'Way lube topped up, coolant at 7%.']],
            ],
            [
                'schedule' => 'inj01-hydraulic', 'tech' => 0, 'created' => 21, 'due' => 0,
                'flow' => [[0.2, WorkOrderStatus::InProgress, null], [0.3, WorkOrderStatus::Done, 'Return filter replaced.']],
            ],
            [
                'schedule' => 'utl03-loadtest', 'tech' => 3, 'created' => 4, 'due' => 0,
                'flow' => [],
            ],
            [
                'schedule' => 'crn01-rope', 'tech' => 2, 'created' => 25, 'due' => 0,
                'flow' => [[0.3, WorkOrderStatus::InProgress, null], [0.5, WorkOrderStatus::Done, 'No broken wires found, brake OK.']],
            ],
        ];

        foreach ($orders as $order) {
            $this->createWorkOrder($order, $schedules);
        }

        Carbon::setTestNow();
    }

    /**
     * Creates a work order as if it happened in the past: the clock is moved
     * to each moment so timestamps and status history line up.
     *
     * @param  array<string, mixed>  $order
     * @param  Collection<string, PreventiveSchedule>  $schedules
     */
    private function createWorkOrder(array $order, Collection $schedules): void
    {
        $realNow = Carbon::now();
        $createdAt = $realNow->copy()->subMinutes((int) round($order['created'] * 24 * 60));
        $technician = $this->technicians[$order['tech']];

        Carbon::setTestNow($createdAt);

        if (isset($order['schedule'])) {
            $schedule = $schedules[$order['schedule']];
            $attributes = [
                'title' => $schedule->title,
                'description' => $schedule->description,
                'machine_id' => $schedule->machine_id,
                'preventive_schedule_id' => $schedule->id,
                'type' => WorkOrderType::Preventive,
                'priority' => $schedule->priority,
                'created_by' => null,
            ];
        } else {
            $attributes = [
                'title' => $order['title'],
                'description' => $order['description'],
                'machine_id' => $this->machines[$order['machine']]->id,
                'type' => WorkOrderType::Corrective,
                'priority' => $order['priority'],
                'created_by' => $this->supervisor->id,
            ];
        }

        $workOrder = WorkOrder::create($attributes + [
            'assigned_to' => $technician->id,
            'due_date' => $createdAt->copy()->addDays($order['due'])->toDateString(),
            'notes' => $order['notes'] ?? null,
        ]);

        $moment = $createdAt->copy();

        foreach ($order['flow'] as [$daysLater, $status, $note]) {
            $moment = $moment->copy()->addMinutes((int) round($daysLater * 24 * 60));
            Carbon::setTestNow($moment->min($realNow));
            $workOrder->transitionTo($status, $technician, $note);
        }

        Carbon::setTestNow($realNow);

        if ($workOrder->preventiveSchedule && $workOrder->status === WorkOrderStatus::Done) {
            $workOrder->preventiveSchedule->update(['last_generated_at' => $createdAt]);
        }
    }
}
