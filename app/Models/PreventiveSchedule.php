<?php

namespace App\Models;

use App\Enums\WorkOrderPriority;
use App\Enums\WorkOrderStatus;
use Database\Factories\PreventiveScheduleFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PreventiveSchedule extends Model
{
    /** @use HasFactory<PreventiveScheduleFactory> */
    use HasFactory;

    protected $fillable = [
        'machine_id',
        'title',
        'description',
        'interval_days',
        'next_due_date',
        'assigned_to',
        'priority',
        'is_active',
        'last_generated_at',
    ];

    protected function casts(): array
    {
        return [
            'interval_days' => 'integer',
            'next_due_date' => 'date',
            'priority' => WorkOrderPriority::class,
            'is_active' => 'boolean',
            'last_generated_at' => 'datetime',
        ];
    }

    /**
     * Active schedules whose next due date is today or earlier.
     *
     * @param  Builder<PreventiveSchedule>  $query
     */
    public function scopeDue(Builder $query): void
    {
        $query->where('is_active', true)->whereDate('next_due_date', '<=', today());
    }

    /**
     * @return BelongsTo<Machine, $this>
     */
    public function machine(): BelongsTo
    {
        return $this->belongsTo(Machine::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /**
     * @return HasMany<WorkOrder, $this>
     */
    public function workOrders(): HasMany
    {
        return $this->hasMany(WorkOrder::class);
    }

    public function hasUnfinishedWorkOrder(): bool
    {
        return $this->workOrders()->where('status', '!=', WorkOrderStatus::Done)->exists();
    }
}
