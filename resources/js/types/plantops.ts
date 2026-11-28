export type UserRole = 'admin' | 'supervisor' | 'technician';
export type MachineStatus = 'running' | 'down' | 'maintenance';
export type WorkOrderStatus = 'open' | 'in_progress' | 'done';
export type WorkOrderPriority = 'low' | 'medium' | 'high' | 'critical';
export type WorkOrderType = 'corrective' | 'preventive';

export interface Option<T extends string = string> {
    value: T;
    label: string;
}

export interface UserSummary {
    id: number;
    name: string;
}

export interface Machine {
    id: number;
    code: string;
    name: string;
    location: string;
    manufacturer: string | null;
    status: MachineStatus;
    open_work_orders_count?: number;
    created_at: string;
    updated_at: string;
}

export type MachineSummary = Pick<Machine, 'id' | 'code' | 'name'> & { status?: MachineStatus };

export interface MachineDowntime {
    id: number;
    machine_id: number;
    type: MachineStatus;
    started_at: string;
    ended_at: string | null;
}

export interface PreventiveSchedule {
    id: number;
    machine_id: number;
    title: string;
    description: string | null;
    interval_days: number;
    next_due_date: string;
    assigned_to: number | null;
    priority: WorkOrderPriority;
    is_active: boolean;
    last_generated_at: string | null;
    machine?: MachineSummary;
    assignee?: UserSummary | null;
}

export interface WorkOrderStatusChange {
    id: number;
    from_status: WorkOrderStatus | null;
    to_status: WorkOrderStatus;
    note: string | null;
    created_at: string;
    changed_by: UserSummary | null;
}

export interface WorkOrder {
    id: number;
    number: string;
    title: string;
    description: string | null;
    machine_id: number;
    assigned_to: number | null;
    created_by: number | null;
    preventive_schedule_id: number | null;
    type: WorkOrderType;
    priority: WorkOrderPriority;
    status: WorkOrderStatus;
    due_date: string | null;
    notes: string | null;
    started_at: string | null;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
    is_overdue: boolean;
    machine?: MachineSummary & Partial<Machine>;
    assignee?: UserSummary | null;
    creator?: UserSummary | null;
    preventive_schedule?: Pick<PreventiveSchedule, 'id' | 'title' | 'interval_days'> | null;
    status_changes?: WorkOrderStatusChange[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
}

export const machineStatusOptions: Option<MachineStatus>[] = [
    { value: 'running', label: 'Running' },
    { value: 'down', label: 'Down' },
    { value: 'maintenance', label: 'Maintenance' },
];

export const workOrderStatusOptions: Option<WorkOrderStatus>[] = [
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In progress' },
    { value: 'done', label: 'Done' },
];

export const priorityOptions: Option<WorkOrderPriority>[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' },
];

export const workOrderTypeOptions: Option<WorkOrderType>[] = [
    { value: 'corrective', label: 'Corrective' },
    { value: 'preventive', label: 'Preventive' },
];

export function labelFor<T extends string>(options: Option<T>[], value: T | null | undefined): string {
    return options.find((o) => o.value === value)?.label ?? (value ?? '');
}
