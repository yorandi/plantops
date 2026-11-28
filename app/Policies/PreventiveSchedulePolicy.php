<?php

namespace App\Policies;

use App\Models\PreventiveSchedule;
use App\Models\User;

/**
 * Preventive plans are visible to everyone and managed by supervisors and
 * admins.
 */
class PreventiveSchedulePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->isManager();
    }

    public function update(User $user, PreventiveSchedule $schedule): bool
    {
        return $user->isManager();
    }

    public function delete(User $user, PreventiveSchedule $schedule): bool
    {
        return $user->isManager();
    }

    /**
     * Trigger the generator by hand instead of waiting for the scheduler.
     */
    public function generate(User $user): bool
    {
        return $user->isManager();
    }
}
