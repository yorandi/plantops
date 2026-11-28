<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class ResetDemoCommand extends Command
{
    protected $signature = 'plantops:reset-demo
        {--if-empty : Only seed when the database has no users yet (safe for every release)}
        {--force : Run even when DEMO_MODE is off}';

    protected $description = 'Wipe the database and load fresh demo data (public demo only)';

    public function handle(): int
    {
        if (! config('plantops.demo_mode') && ! $this->option('force')) {
            if ($this->option('if-empty')) {
                $this->line('DEMO_MODE is off, nothing to seed.');

                return self::SUCCESS;
            }

            $this->error('DEMO_MODE is off. This would erase all data; pass --force if you really mean it.');

            return self::FAILURE;
        }

        if ($this->option('if-empty')) {
            if (User::query()->exists()) {
                $this->line('Demo data already present, skipping.');

                return self::SUCCESS;
            }

            $this->call('db:seed', ['--force' => true]);
            $this->info('Demo data loaded.');

            return self::SUCCESS;
        }

        $this->call('migrate:fresh', ['--seed' => true, '--force' => true]);
        $this->info('Demo data reset.');

        return self::SUCCESS;
    }
}
