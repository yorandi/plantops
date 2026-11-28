<?php

namespace App\Models;

use App\Enums\MachineStatus;
use Database\Factories\MachineFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Machine extends Model
{
    /** @use HasFactory<MachineFactory> */
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'location',
        'manufacturer',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => MachineStatus::class,
        ];
    }

    /**
     * Keep the downtime log in step with the machine status: every change
     * closes the running stop (if any) and opens a new one when the machine
     * is not running.
     */
    protected static function booted(): void
    {
        static::created(function (Machine $machine) {
            if ($machine->status->isStopped()) {
                $machine->downtimes()->create([
                    'type' => $machine->status,
                    'started_at' => now(),
                ]);
            }
        });

        static::updated(function (Machine $machine) {
            if (! $machine->wasChanged('status')) {
                return;
            }

            $machine->downtimes()->whereNull('ended_at')->update(['ended_at' => now()]);

            if ($machine->status->isStopped()) {
                $machine->downtimes()->create([
                    'type' => $machine->status,
                    'started_at' => now(),
                ]);
            }
        });
    }

    /**
     * @return HasMany<WorkOrder, $this>
     */
    public function workOrders(): HasMany
    {
        return $this->hasMany(WorkOrder::class);
    }

    /**
     * @return HasMany<MachineDowntime, $this>
     */
    public function downtimes(): HasMany
    {
        return $this->hasMany(MachineDowntime::class);
    }

    /**
     * @return HasOne<MachineDowntime, $this>
     */
    public function currentDowntime(): HasOne
    {
        return $this->hasOne(MachineDowntime::class)->whereNull('ended_at')->latestOfMany('started_at');
    }

    /**
     * @return HasMany<PreventiveSchedule, $this>
     */
    public function preventiveSchedules(): HasMany
    {
        return $this->hasMany(PreventiveSchedule::class);
    }
}
