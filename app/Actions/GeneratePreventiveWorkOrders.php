<?php

namespace App\Actions;

use App\Enums\WorkOrderType;
use App\Models\PreventiveSchedule;
use App\Models\WorkOrder;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

/**
 * Turns every due preventive schedule into a work order and moves the
 * schedule to its next due date.
 *
 * Safe to run any number of times a day: once a schedule is handled its
 * next due date is in the future, so it is not picked up again. If the work
 * order from the previous cycle is still unfinished, no duplicate is created
 * and the schedule simply moves on to the next cycle.
 */
class GeneratePreventiveWorkOrders
{
    /**
     * @return array{created: list<WorkOrder>, skipped: list<PreventiveSchedule>}
     */
    public function handle(): array
    {
        $created = [];
        $skipped = [];

        // lazyById, not offset chunks: handled rows drop out of the "due" scope.
        PreventiveSchedule::query()->due()->lazyById()->each(function (PreventiveSchedule $schedule) use (&$created, &$skipped) {
            DB::transaction(function () use ($schedule, &$created, &$skipped) {
                if ($schedule->hasUnfinishedWorkOrder()) {
                    $skipped[] = $schedule;
                } else {
                    $created[] = WorkOrder::create([
                        'title' => $schedule->title,
                        'description' => $schedule->description,
                        'machine_id' => $schedule->machine_id,
                        'assigned_to' => $schedule->assigned_to,
                        'preventive_schedule_id' => $schedule->id,
                        'type' => WorkOrderType::Preventive,
                        'priority' => $schedule->priority,
                        'due_date' => $schedule->next_due_date,
                    ]);

                    $schedule->last_generated_at = now();
                }

                $schedule->next_due_date = $this->nextDueDate($schedule);
                $schedule->save();
            });
        });

        return ['created' => $created, 'skipped' => $skipped];
    }

    /**
     * Keep the calendar rhythm (due date + n * interval) and skip cycles that
     * were missed while nothing ran, so the next date is always after today.
     */
    private function nextDueDate(PreventiveSchedule $schedule): CarbonInterface
    {
        $next = $schedule->next_due_date->copy();

        do {
            $next = $next->addDays($schedule->interval_days);
        } while ($next->lte(today()));

        return $next;
    }
}
