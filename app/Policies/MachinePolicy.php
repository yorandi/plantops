<?php

namespace App\Policies;

use App\Models\Machine;
use App\Models\User;

/**
 * Everyone on the floor can see machines; supervisors and admins maintain
 * the asset register; only admins remove assets.
 */
class MachinePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Machine $machine): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->isManager();
    }

    public function update(User $user, Machine $machine): bool
    {
        return $user->isManager();
    }

    public function delete(User $user, Machine $machine): bool
    {
        return $user->isAdmin();
    }
}
