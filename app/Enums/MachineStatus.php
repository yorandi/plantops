<?php

namespace App\Enums;

enum MachineStatus: string
{
    case Running = 'running';
    case Down = 'down';
    case Maintenance = 'maintenance';

    public function label(): string
    {
        return match ($this) {
            self::Running => 'Running',
            self::Down => 'Down',
            self::Maintenance => 'Maintenance',
        };
    }

    /**
     * Whether the machine is not producing in this status.
     */
    public function isStopped(): bool
    {
        return $this !== self::Running;
    }
}
