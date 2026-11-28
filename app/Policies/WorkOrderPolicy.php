<?php

namespace App\Policies;

use App\Models\User;
use App\Models\WorkOrder;

/**
 * Anyone can report a problem (create a work order). Supervisors and admins
 * plan, edit and delete work orders; a technician can only move the status
 * of work orders assigned to them.
 */
class WorkOrderPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, WorkOrder $workOrder): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, WorkOrder $workOrder): bool
    {
        return $user->isManager();
    }

    public function updateStatus(User $user, WorkOrder $workOrder): bool
    {
        return $user->isManager() || (int) $workOrder->assigned_to === $user->id;
    }

    public function delete(User $user, WorkOrder $workOrder): bool
    {
        return $user->isManager();
    }
}
