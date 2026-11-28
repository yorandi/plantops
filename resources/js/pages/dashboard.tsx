import { MachineStatusBadge, PriorityBadge, WorkOrderStatusBadge } from '@/components/status-badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type SharedData } from '@/types';
import {
    type MachineStatus,
    type PreventiveSchedule,
    type UserSummary,
    type WorkOrder,
    type WorkOrderPriority,
    type WorkOrderStatus,
} from '@/types/plantops';
import { Head, Link, usePage } from '@inertiajs/react';
import { AlertTriangle, CalendarClock, CheckCircle2, ClipboardList, Gauge } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

interface StoppedMachine {
    id: number;
    code: string;
    name: string;
    location: string;
    status: MachineStatus;
    since: string | null;
    work_order: {
        id: number;
        number: string;
        title: string;
        status: WorkOrderStatus;
        priority: WorkOrderPriority;
        assignee: UserSummary | null;
    } | null;
}

interface DowntimeRow {
    machine_id: number;
    code: string;
    name: string;
    unplanned_minutes: number;
    planned_minutes: number;
    total_minutes: number;
    stops: number;
}

interface Props {
    stats: {
        machines: number;
        running: number;
        down: number;
        maintenance: number;
        openWorkOrders: number;
        overdueWorkOrders: number;
        myOpenWorkOrders: number;
        availability: number | null;
    };
    stoppedMachines: StoppedMachine[];
    overdueWorkOrders: WorkOrder[];
    downtimeByMachine: DowntimeRow[];
    totalDowntimeMinutes: number;
    upcomingPreventive: PreventiveSchedule[];
    windowDays: number;
}

/** Re-render every minute so "down for" durations stay current. */
function useNow(): number {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 60_000);
        return () => clearInterval(id);
    }, []);
    return now;
}

export default function Dashboard({
    stats,
    stoppedMachines,
    overdueWorkOrders,
    downtimeByMachine,
    totalDowntimeMinutes,
    upcomingPreventive,
    windowDays,
}: Props) {
    const { auth } = usePage<SharedData>().props;
    const now = useNow();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Machines running"
                        value={`${stats.running} / ${stats.machines}`}
                        icon={<Gauge />}
                        footnote={
                            <span className="flex flex-wrap gap-x-3">
                                <span>{stats.down} down</span>
                                <span>{stats.maintenance} in maintenance</span>
                            </span>
                        }
                        href={route('machines.index')}
                    />
                    <StatCard
                        label={`Availability, last ${windowDays} days`}
                        value={stats.availability === null ? '-' : `${stats.availability}%`}
                        icon={<CheckCircle2 />}
                        footnote={`${formatDuration(totalDowntimeMinutes)} total downtime`}
                    />
                    <StatCard
                        label="Open work orders"
                        value={stats.openWorkOrders}
                        icon={<ClipboardList />}
                        footnote={auth.user.role === 'technician' ? `${stats.myOpenWorkOrders} assigned to you` : 'Open and in progress'}
                        href={route('work-orders.index', auth.user.role === 'technician' ? { scope: 'mine' } : {})}
                    />
                    <StatCard
                        label="Overdue work orders"
                        value={stats.overdueWorkOrders}
                        icon={<AlertTriangle />}
                        footnote="Past due date and not done"
                        tone={stats.overdueWorkOrders > 0 ? 'critical' : undefined}
                        href={route('work-orders.index', { scope: 'overdue' })}
                    />
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Machines stopped now</CardTitle>
                            <CardDescription>Down or under maintenance, with the work order handling it.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {stoppedMachines.length === 0 ? (
                                <EmptyState>All machines are running.</EmptyState>
                            ) : (
                                <ul className="divide-y">
                                    {stoppedMachines.map((m) => (
                                        <li key={m.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link href={route('machines.show', m.id)} className="font-medium hover:underline">
                                                        <span className="font-mono">{m.code}</span> {m.name}
                                                    </Link>
                                                    <MachineStatusBadge status={m.status} />
                                                </div>
                                                <p className="text-muted-foreground text-xs">{m.location}</p>
                                                {m.work_order ? (
                                                    <Link
                                                        href={route('work-orders.show', m.work_order.id)}
                                                        className="mt-1 block text-sm hover:underline"
                                                    >
                                                        <span className="text-muted-foreground font-mono">{m.work_order.number}</span>{' '}
                                                        {m.work_order.title}
                                                        <span className="text-muted-foreground">
                                                            {' '}
                                                            · {m.work_order.assignee?.name ?? 'Unassigned'}
                                                        </span>
                                                    </Link>
                                                ) : (
                                                    <Link
                                                        href={route('work-orders.create', { machine: m.id })}
                                                        className="mt-1 block text-sm text-red-600 hover:underline dark:text-red-400"
                                                    >
                                                        No open work order. Create one
                                                    </Link>
                                                )}
                                            </div>
                                            <div className="shrink-0 text-left sm:text-right">
                                                <p className="text-sm font-semibold tabular-nums">
                                                    {m.since ? formatDuration((now - new Date(m.since).getTime()) / 60000) : '-'}
                                                </p>
                                                <p className="text-muted-foreground text-xs">stopped for</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Overdue work orders</CardTitle>
                            <CardDescription>Oldest due date first.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {overdueWorkOrders.length === 0 ? (
                                <EmptyState>Nothing is overdue.</EmptyState>
                            ) : (
                                <ul className="divide-y">
                                    {overdueWorkOrders.map((wo) => (
                                        <li key={wo.id} className="flex items-start justify-between gap-3 py-3">
                                            <div className="min-w-0">
                                                <Link href={route('work-orders.show', wo.id)} className="font-medium hover:underline">
                                                    {wo.title}
                                                </Link>
                                                <p className="text-muted-foreground text-xs">
                                                    <span className="font-mono">{wo.number}</span> ·{' '}
                                                    <span className="font-mono">{wo.machine?.code}</span> · {wo.assignee?.name ?? 'Unassigned'}
                                                </p>
                                                <div className="mt-1 flex gap-1">
                                                    <PriorityBadge priority={wo.priority} />
                                                    <WorkOrderStatusBadge status={wo.status} />
                                                </div>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-sm font-semibold text-red-600 dark:text-red-400">{formatDate(wo.due_date)}</p>
                                                <p className="text-muted-foreground text-xs">due</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 xl:grid-cols-3">
                    <DowntimeChart rows={downtimeByMachine} windowDays={windowDays} />

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Preventive, next 7 days</CardTitle>
                            <CardDescription>Work orders open automatically on the due date.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {upcomingPreventive.length === 0 ? (
                                <EmptyState>No preventive tasks due this week.</EmptyState>
                            ) : (
                                <ul className="divide-y">
                                    {upcomingPreventive.map((s) => (
                                        <li key={s.id} className="flex items-start justify-between gap-3 py-2.5">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium">{s.title}</p>
                                                <p className="text-muted-foreground text-xs">
                                                    <span className="font-mono">{s.machine?.code}</span> · {s.assignee?.name ?? 'Unassigned'}
                                                </p>
                                            </div>
                                            <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs">
                                                <CalendarClock className="size-3" />
                                                {formatDate(s.next_due_date)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <Link href={route('preventive-schedules.index')} className="text-muted-foreground mt-3 block text-sm hover:underline">
                                All schedules →
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

function StatCard({
    label,
    value,
    icon,
    footnote,
    href,
    tone,
}: {
    label: string;
    value: ReactNode;
    icon: ReactNode;
    footnote?: ReactNode;
    href?: string;
    tone?: 'critical';
}) {
    const body = (
        <Card className={cn('h-full transition-colors', href && 'hover:bg-muted/40')}>
            <CardHeader className="pb-2">
                <div className="text-muted-foreground flex items-center justify-between text-sm [&_svg]:size-4">
                    <span>{label}</span>
                    <span className={cn(tone === 'critical' && 'text-red-600 dark:text-red-400')}>{icon}</span>
                </div>
                <CardTitle className="text-3xl font-semibold tabular-nums">{value}</CardTitle>
            </CardHeader>
            {footnote && <CardContent className="text-muted-foreground text-xs">{footnote}</CardContent>}
        </Card>
    );

    return href ? (
        <Link href={href} className="block">
            {body}
        </Link>
    ) : (
        body
    );
}

function EmptyState({ children }: { children: ReactNode }) {
    return <p className="text-muted-foreground py-6 text-center text-sm">{children}</p>;
}

/**
 * Horizontal stacked bars, one per machine: unplanned (down) then planned
 * (maintenance) minutes. Colors validated for CVD separation in light and
 * dark mode; values are always printed in text ink and a legend is shown,
 * so identity never relies on color alone.
 */
function DowntimeChart({ rows, windowDays }: { rows: DowntimeRow[]; windowDays: number }) {
    const max = Math.max(1, ...rows.map((r) => r.total_minutes));
    const [hover, setHover] = useState<number | null>(null);

    return (
        <Card className="xl:col-span-2">
            <CardHeader>
                <CardTitle className="text-base">Downtime per machine, last {windowDays} days</CardTitle>
                <CardDescription>Top machines by hours stopped.</CardDescription>
            </CardHeader>
            <CardContent>
                {rows.length === 0 ? (
                    <EmptyState>No downtime recorded in this period.</EmptyState>
                ) : (
                    <>
                        <div className="text-muted-foreground mb-4 flex flex-wrap gap-4 text-xs">
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-sm bg-red-600 dark:bg-red-500" /> Unplanned (down)
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-sm bg-blue-600 dark:bg-blue-500" /> Planned (maintenance)
                            </span>
                        </div>
                        <ul className="space-y-1">
                            {rows.map((r) => (
                                <li
                                    key={r.machine_id}
                                    className="hover:bg-muted/40 relative grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-3 rounded-md px-1 py-1.5 text-sm"
                                    onMouseEnter={() => setHover(r.machine_id)}
                                    onMouseLeave={() => setHover(null)}
                                >
                                    <Link
                                        href={route('machines.show', r.machine_id)}
                                        className="truncate font-mono text-xs hover:underline"
                                        title={r.name}
                                    >
                                        {r.code}
                                    </Link>
                                    <div className="flex h-3 items-center gap-[2px]" aria-hidden>
                                        {r.unplanned_minutes > 0 && (
                                            <div
                                                className="h-full rounded-l-[4px] bg-red-600 last:rounded-r-[4px] dark:bg-red-500"
                                                style={{ width: `${(r.unplanned_minutes / max) * 100}%` }}
                                            />
                                        )}
                                        {r.planned_minutes > 0 && (
                                            <div
                                                className="h-full rounded-r-[4px] bg-blue-600 first:rounded-l-[4px] dark:bg-blue-500"
                                                style={{ width: `${(r.planned_minutes / max) * 100}%` }}
                                            />
                                        )}
                                    </div>
                                    <span className="text-right text-xs tabular-nums">{formatDuration(r.total_minutes)}</span>
                                    {hover === r.machine_id && (
                                        <div
                                            role="tooltip"
                                            className="bg-popover text-popover-foreground absolute top-full left-20 z-10 mt-1 w-56 rounded-md border p-2.5 text-xs shadow-md"
                                        >
                                            <p className="mb-1 font-medium">
                                                {r.code} · {r.name}
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-muted-foreground">Unplanned</span>
                                                <span className="tabular-nums">{formatDuration(r.unplanned_minutes)}</span>
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-muted-foreground">Planned</span>
                                                <span className="tabular-nums">{formatDuration(r.planned_minutes)}</span>
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-muted-foreground">Stops</span>
                                                <span className="tabular-nums">{r.stops}</span>
                                            </p>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                        <table className="sr-only">
                            <caption>Downtime per machine in minutes</caption>
                            <thead>
                                <tr>
                                    <th>Machine</th>
                                    <th>Unplanned</th>
                                    <th>Planned</th>
                                    <th>Stops</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r) => (
                                    <tr key={r.machine_id}>
                                        <td>{r.code}</td>
                                        <td>{r.unplanned_minutes}</td>
                                        <td>{r.planned_minutes}</td>
                                        <td>{r.stops}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
