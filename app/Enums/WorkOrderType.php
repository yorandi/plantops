<?php

namespace App\Enums;

enum WorkOrderType: string
{
    case Corrective = 'corrective';
    case Preventive = 'preventive';

    public function label(): string
    {
        return ucfirst($this->value);
    }
}
