<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ResetDemoCommand extends Command
{
    protected $signature = 'plantops:reset-demo {--force : Run even when DEMO_MODE is off}';

    protected $description = 'Wipe the database and load fresh demo data (public demo only)';

    public function handle(): int
    {
        if (! config('plantops.demo_mode') && ! $this->option('force')) {
            $this->error('DEMO_MODE is off. This would erase all data; pass --force if you really mean it.');

            return self::FAILURE;
        }

        $this->call('migrate:fresh', ['--seed' => true, '--force' => true]);
        $this->info('Demo data reset.');

        return self::SUCCESS;
    }
}
