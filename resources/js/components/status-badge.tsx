import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import {
    labelFor,
    machineStatusOptions,
    priorityOptions,
    workOrderStatusOptions,
    type MachineStatus,
    type WorkOrderPriority,
    type WorkOrderStatus,
} from '@/types/plantops';

const base = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap';

const machineColors: Record<MachineStatus, string> = {
    running: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
    down: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
    maintenance: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
};

const machineDots: Record<MachineStatus, string> = {
    running: 'bg-emerald-500',
    down: 'bg-red-500',
    maintenance: 'bg-amber-500',
};

export function MachineStatusBadge({ status, className }: { status: MachineStatus; className?: string }) {
    return (
        <span className={cn(base, machineColors[status], className)}>
            <span className={cn('size-1.5 rounded-full', machineDots[status])} />
            {t(labelFor(machineStatusOptions, status))}
        </span>
    );
}

const workOrderColors: Record<WorkOrderStatus, string> = {
    open: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
    in_progress: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
    done: 'border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400',
};

export function WorkOrderStatusBadge({ status, className }: { status: WorkOrderStatus; className?: string }) {
    return <span className={cn(base, workOrderColors[status], className)}>{t(labelFor(workOrderStatusOptions, status))}</span>;
}

const priorityColors: Record<WorkOrderPriority, string> = {
    low: 'border-neutral-200 text-neutral-600 dark:border-neutral-800 dark:text-neutral-400',
    medium: 'border-sky-200 text-sky-700 dark:border-sky-900 dark:text-sky-300',
    high: 'border-orange-200 text-orange-700 dark:border-orange-900 dark:text-orange-300',
    critical: 'border-red-300 bg-red-600 text-white dark:border-red-700',
};

export function PriorityBadge({ priority, className }: { priority: WorkOrderPriority; className?: string }) {
    return <span className={cn(base, priorityColors[priority], className)}>{t(labelFor(priorityOptions, priority))}</span>;
}
