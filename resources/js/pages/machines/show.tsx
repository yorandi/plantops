import ConfirmDelete from '@/components/confirm-delete';
import PageHeader from '@/components/page-header';
import { MachineStatusBadge, PriorityBadge, WorkOrderStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime, formatDuration } from '@/lib/format';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { type Machine, type MachineDowntime, type PreventiveSchedule, type WorkOrder } from '@/types/plantops';
import { Head, Link } from '@inertiajs/react';
import { Factory, Pencil, Plus } from 'lucide-react';

interface Props {
    machine: Machine;
    openWorkOrders: WorkOrder[];
    recentWorkOrders: WorkOrder[];
    schedules: PreventiveSchedule[];
    downtimes: MachineDowntime[];
    downtimeMinutes30d: number;
    can: { update: boolean; delete: boolean };
}

export default function MachineShow({ machine, openWorkOrders, recentWorkOrders, schedules, downtimes, downtimeMinutes30d, can }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Machines', href: '/machines' },
        { title: machine.code, href: `/machines/${machine.id}` },
    ];

    const availability = Math.max(0, 100 - (downtimeMinutes30d / (30 * 24 * 60)) * 100);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${machine.code} ${machine.name}`} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="machineDetail"
                    icon={<Factory />}
                    tone={machine.status === 'running' ? 'emerald' : machine.status === 'down' ? 'red' : 'amber'}
                    title={
                        <span className="flex flex-wrap items-center gap-3">
                            <span className="font-mono">{machine.code}</span>
                            <span>{machine.name}</span>
                            <MachineStatusBadge status={machine.status} />
                        </span>
                    }
                    description={[machine.location, machine.manufacturer].filter(Boolean).join(' · ')}
                    actions={
                        <>
                            <Button asChild>
                                <Link href={route('work-orders.create', { machine: machine.id })}>
                                    <Plus />
                                    {t('Report problem')}
                                </Link>
                            </Button>
                            {can.update && (
                                <Button variant="outline" asChild>
                                    <Link href={route('machines.edit', machine.id)}>
                                        <Pencil />
                                        {t('Edit')}
                                    </Link>
                                </Button>
                            )}
                            {can.delete && (
                                <ConfirmDelete
                                    url={route('machines.destroy', machine.id)}
                                    title={`Delete ${machine.code}?`}
                                    description={t(
                                        'This also deletes its work orders, preventive schedules and downtime history. This cannot be undone.',
                                    )}
                                />
                            )}
                        </>
                    }
                />

                <div className="grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>{t('Downtime, last 30 days')}</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{formatDuration(downtimeMinutes30d)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>{t('Availability, last 30 days')}</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{availability.toFixed(1)}%</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>{t('Open work orders')}</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">{openWorkOrders.length}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">{t('Open work orders')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <WorkOrderList items={openWorkOrders} empty={t('No open work orders.')} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">{t('Preventive schedules')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {schedules.length === 0 ? (
                                <p className="text-muted-foreground text-sm">{t('No preventive schedules for this machine.')}</p>
                            ) : (
                                <ul className="divide-y text-sm">
                                    {schedules.map((s) => (
                                        <li key={s.id} className="flex items-start justify-between gap-3 py-2">
                                            <div>
                                                <p className="font-medium">{s.title}</p>
                                                <p className="text-muted-foreground text-xs">
                                                    {t('Every :days days', { days: s.interval_days })}
                                                    {s.assignee ? ` · ${s.assignee.name}` : ''}
                                                    {!s.is_active && ` · ${t('paused')}`}
                                                </p>
                                            </div>
                                            <span className="text-muted-foreground shrink-0 text-xs">
                                                {t('Next: :date', { date: formatDate(s.next_due_date) })}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">{t('Recently completed')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <WorkOrderList items={recentWorkOrders} empty={t('Nothing completed yet.')} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">{t('Downtime log')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {downtimes.length === 0 ? (
                                <p className="text-muted-foreground text-sm">{t('No stops in the last 30 days.')}</p>
                            ) : (
                                <ul className="divide-y text-sm">
                                    {downtimes.map((d) => {
                                        const end = d.ended_at ? new Date(d.ended_at) : new Date();
                                        const minutes = (end.getTime() - new Date(d.started_at).getTime()) / 60000;
                                        return (
                                            <li key={d.id} className="flex items-center justify-between gap-3 py-2">
                                                <div className="flex items-center gap-2">
                                                    <MachineStatusBadge status={d.type} />
                                                    <span className="text-muted-foreground text-xs">{formatDateTime(d.started_at)}</span>
                                                </div>
                                                <span className="tabular-nums">
                                                    {d.ended_at ? formatDuration(minutes) : `${t('ongoing')} · ${formatDuration(minutes)}`}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

function WorkOrderList({ items, empty }: { items: WorkOrder[]; empty: string }) {
    if (items.length === 0) return <p className="text-muted-foreground text-sm">{empty}</p>;

    return (
        <ul className="divide-y text-sm">
            {items.map((wo) => (
                <li key={wo.id} className="flex items-start justify-between gap-3 py-2">
                    <div className="min-w-0">
                        <Link href={route('work-orders.show', wo.id)} className="font-medium hover:underline">
                            <span className="text-muted-foreground font-mono">{wo.number}</span> {wo.title}
                        </Link>
                        <p className="text-muted-foreground text-xs">
                            {wo.assignee?.name ?? t('Unassigned')} · {t('due :date', { date: formatDate(wo.due_date) })}
                            {wo.is_overdue && <span className="font-medium text-red-600 dark:text-red-400"> · {t('overdue')}</span>}
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                        <PriorityBadge priority={wo.priority} />
                        <WorkOrderStatusBadge status={wo.status} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
