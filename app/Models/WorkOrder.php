<?php

namespace App\Models;

use App\Enums\WorkOrderPriority;
use App\Enums\WorkOrderStatus;
use App\Enums\WorkOrderType;
use Database\Factories\WorkOrderFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use InvalidArgumentException;

class WorkOrder extends Model
{
    /** @use HasFactory<WorkOrderFactory> */
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'machine_id',
        'assigned_to',
        'created_by',
        'preventive_schedule_id',
        'type',
        'priority',
        'due_date',
        'notes',
    ];

    protected $appends = ['number', 'is_overdue'];

    protected $attributes = [
        'status' => 'open',
        'type' => 'corrective',
        'priority' => 'medium',
    ];

    protected function casts(): array
    {
        return [
            'type' => WorkOrderType::class,
            'priority' => WorkOrderPriority::class,
            'status' => WorkOrderStatus::class,
            'due_date' => 'date',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Every work order starts its history with the "open" entry.
     */
    protected static function booted(): void
    {
        static::created(function (WorkOrder $workOrder) {
            $workOrder->statusChanges()->create([
                'from_status' => null,
                'to_status' => $workOrder->status,
                'changed_by' => $workOrder->created_by,
                'note' => $workOrder->type === WorkOrderType::Preventive && $workOrder->created_by === null
                    ? 'Generated from preventive schedule'
                    : null,
            ]);
        });
    }

    /**
     * Move the work order along open -> in_progress -> done and record who
     * did it in the status history.
     */
    public function transitionTo(WorkOrderStatus $to, ?User $by = null, ?string $note = null): void
    {
        $from = $this->status;

        if (! $from->canTransitionTo($to)) {
            throw new InvalidArgumentException("Cannot move a work order from {$from->value} to {$to->value}.");
        }

        $this->status = $to;

        if ($to === WorkOrderStatus::InProgress) {
            $this->started_at ??= now();
            $this->completed_at = null;
        } elseif ($to === WorkOrderStatus::Done) {
            $this->completed_at = now();
        } elseif ($to === WorkOrderStatus::Open) {
            $this->started_at = null;
        }

        $this->save();

        $this->statusChanges()->create([
            'from_status' => $from,
            'to_status' => $to,
            'changed_by' => $by?->id,
            'note' => $note,
        ]);
    }

    /**
     * Not done and past its due date.
     *
     * @param  Builder<WorkOrder>  $query
     */
    public function scopeOverdue(Builder $query): void
    {
        $query->where('status', '!=', WorkOrderStatus::Done)
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', today());
    }

    /**
     * @return Attribute<string, never>
     */
    protected function number(): Attribute
    {
        return Attribute::get(fn () => 'WO-'.str_pad((string) $this->id, 5, '0', STR_PAD_LEFT));
    }

    /**
     * @return Attribute<bool, never>
     */
    protected function isOverdue(): Attribute
    {
        return Attribute::get(fn () => $this->status !== WorkOrderStatus::Done
            && $this->due_date !== null
            && $this->due_date->lt(today()));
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
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsTo<PreventiveSchedule, $this>
     */
    public function preventiveSchedule(): BelongsTo
    {
        return $this->belongsTo(PreventiveSchedule::class);
    }

    /**
     * @return HasMany<WorkOrderStatusChange, $this>
     */
    public function statusChanges(): HasMany
    {
        return $this->hasMany(WorkOrderStatusChange::class)->orderBy('created_at')->orderBy('id');
    }
}
