<?php

namespace App\Console\Commands;

use App\Actions\GeneratePreventiveWorkOrders;
use Illuminate\Console\Command;

class GeneratePreventiveWorkOrdersCommand extends Command
{
    protected $signature = 'plantops:generate-preventive';

    protected $description = 'Create work orders for preventive maintenance schedules that are due';

    public function handle(GeneratePreventiveWorkOrders $generate): int
    {
        $result = $generate->handle();

        foreach ($result['created'] as $workOrder) {
            $this->line("Created {$workOrder->number}: {$workOrder->title} (machine #{$workOrder->machine_id})");
        }

        foreach ($result['skipped'] as $schedule) {
            $this->line("Skipped schedule #{$schedule->id} \"{$schedule->title}\": previous work order still open");
        }

        $this->info(sprintf('%d work order(s) created, %d schedule(s) skipped.', count($result['created']), count($result['skipped'])));

        return self::SUCCESS;
    }
}
