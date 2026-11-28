<?php

namespace App\Models;

use App\Enums\MachineStatus;
use Carbon\CarbonInterface;
use Database\Factories\MachineDowntimeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MachineDowntime extends Model
{
    /** @use HasFactory<MachineDowntimeFactory> */
    use HasFactory;

    protected $fillable = [
        'machine_id',
        'type',
        'started_at',
        'ended_at',
    ];

    protected function casts(): array
    {
        return [
            'type' => MachineStatus::class,
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Machine, $this>
     */
    public function machine(): BelongsTo
    {
        return $this->belongsTo(Machine::class);
    }

    /**
     * Minutes of this stop that fall inside [$from, $to]; an open stop counts
     * up to $to.
     */
    public function minutesWithin(CarbonInterface $from, CarbonInterface $to): int
    {
        $start = $this->started_at->max($from);
        $end = ($this->ended_at ?? $to)->min($to);

        return $end->greaterThan($start) ? (int) $start->diffInMinutes($end) : 0;
    }
}
