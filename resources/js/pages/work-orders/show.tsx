import ConfirmDelete from '@/components/confirm-delete';
import HelpTip from '@/components/help-tip';
import InputError from '@/components/input-error';
import PageHeader from '@/components/page-header';
import SelectField from '@/components/select-field';
import { MachineStatusBadge, PriorityBadge, WorkOrderStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import {
    labelFor,
    machineStatusOptions,
    workOrderStatusOptions,
    workOrderTypeOptions,
    type Option,
    type WorkOrder,
    type WorkOrderStatus,
} from '@/types/plantops';
import { Head, Link, useForm } from '@inertiajs/react';
import { CalendarClock, Pencil, Wrench } from 'lucide-react';
import { FormEventHandler, type ReactNode } from 'react';

interface Props {
    workOrder: WorkOrder;
    nextStatuses: Option<WorkOrderStatus>[];
    can: { update: boolean; updateStatus: boolean; delete: boolean };
}

export default function WorkOrderShow({ workOrder, nextStatuses, can }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Work orders', href: '/work-orders' },
        { title: workOrder.number, href: `/work-orders/${workOrder.id}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${workOrder.number} ${workOrder.title}`} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    icon={workOrder.type === 'preventive' ? <CalendarClock /> : <Wrench />}
                    tone="violet"
                    title={workOrder.title}
                    description={
                        <span className="flex flex-wrap items-center gap-2">
                            <span className="font-mono">{workOrder.number}</span>
                            <WorkOrderStatusBadge status={workOrder.status} />
                            <PriorityBadge priority={workOrder.priority} />
                            {workOrder.is_overdue && <span className="text-xs font-medium text-red-600 dark:text-red-400">{t('Overdue')}</span>}
                        </span>
                    }
                    actions={
                        <>
                            {can.update && (
                                <Button variant="outline" asChild>
                                    <Link href={route('work-orders.edit', workOrder.id)}>
                                        <Pencil />
                                        {t('Edit')}
                                    </Link>
                                </Button>
                            )}
                            {can.delete && (
                                <ConfirmDelete
                                    url={route('work-orders.destroy', workOrder.id)}
                                    title={`Delete ${workOrder.number}?`}
                                    description={t('The work order and its status history will be removed. This cannot be undone.')}
                                />
                            )}
                        </>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">{t('Details')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                                    <Detail label={t('Machine')}>
                                        {workOrder.machine && (
                                            <span className="flex flex-wrap items-center gap-2">
                                                <Link href={route('machines.show', workOrder.machine.id)} className="hover:underline">
                                                    <span className="font-mono">{workOrder.machine.code}</span> {workOrder.machine.name}
                                                </Link>
                                                {workOrder.machine.status && <MachineStatusBadge status={workOrder.machine.status} />}
                                            </span>
                                        )}
                                    </Detail>
                                    <Detail label={t('Location')}>{workOrder.machine?.location ?? '-'}</Detail>
                                    <Detail label={t('Type')}>
                                        <span>{t(labelFor(workOrderTypeOptions, workOrder.type))}</span>
                                        {workOrder.preventive_schedule && (
                                            <span className="text-muted-foreground">
                                                {' '}
                                                · {workOrder.preventive_schedule.title} (
                                                {t('every :days days', { days: workOrder.preventive_schedule.interval_days })})
                                            </span>
                                        )}
                                    </Detail>
                                    <Detail label={t('Assigned technician')}>{workOrder.assignee?.name ?? t('Unassigned')}</Detail>
                                    <Detail label={t('Due date')}>{formatDate(workOrder.due_date)}</Detail>
                                    <Detail label={t('Reported by')}>{workOrder.creator?.name ?? t('System (preventive schedule)')}</Detail>
                                    <Detail label={t('Started')}>{formatDateTime(workOrder.started_at)}</Detail>
                                    <Detail label={t('Completed')}>{formatDateTime(workOrder.completed_at)}</Detail>
                                </dl>

                                <div className="space-y-1 text-sm">
                                    <p className="text-muted-foreground">{t('Description')}</p>
                                    <p className="whitespace-pre-line">{workOrder.description || '-'}</p>
                                </div>
                                <div className="space-y-1 text-sm">
                                    <p className="text-muted-foreground">{t('Notes')}</p>
                                    <p className="whitespace-pre-line">{workOrder.notes || '-'}</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-1.5 text-base">
                                    {t('Status history')}
                                    <HelpTip topic="statusHistory" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ol className="relative space-y-5 border-l pl-5">
                                    {(workOrder.status_changes ?? []).map((change) => (
                                        <li key={change.id} className="relative">
                                            <span className="bg-background absolute top-1 -left-[26px] size-3 rounded-full border-2 border-current" />
                                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                                {change.from_status ? (
                                                    <>
                                                        <WorkOrderStatusBadge status={change.from_status} />
                                                        <span className="text-muted-foreground">→</span>
                                                    </>
                                                ) : (
                                                    <span className="text-muted-foreground">{t('Created as')}</span>
                                                )}
                                                <WorkOrderStatusBadge status={change.to_status} />
                                            </div>
                                            <p className="text-muted-foreground mt-1 text-xs">
                                                {formatDateTime(change.created_at)} · {change.changed_by?.name ?? t('System')}
                                            </p>
                                            {change.note && <p className="mt-1 text-sm">{change.note}</p>}
                                        </li>
                                    ))}
                                </ol>
                            </CardContent>
                        </Card>
                    </div>

                    {can.updateStatus ? (
                        <StatusPanel key={workOrder.status} workOrder={workOrder} nextStatuses={nextStatuses} />
                    ) : (
                        <Card className="h-fit">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-1.5 text-base">
                                    {t('Update status')}
                                    <HelpTip topic="statusUpdate" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-muted-foreground text-sm">
                                {t('Only the assigned technician or a supervisor can change the status of this work order.')}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="space-y-1">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{children}</dd>
        </div>
    );
}

function StatusPanel({ workOrder, nextStatuses }: Pick<Props, 'workOrder' | 'nextStatuses'>) {
    const { data, setData, patch, processing, errors, reset } = useForm({
        status: nextStatuses[0]?.value ?? '',
        note: '',
        notes: workOrder.notes ?? '',
        machine_status: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('work-orders.status', workOrder.id), {
            preserveScroll: true,
            onSuccess: () => reset('note', 'machine_status'),
        });
    };

    return (
        <Card className="h-fit">
            <CardHeader>
                <CardTitle className="flex items-center gap-1.5 text-base">
                    {t('Update status')}
                    <HelpTip topic="statusUpdate" />
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-4">
                    <p className="text-muted-foreground text-sm">
                        {t('Currently')} <strong className="text-foreground">{t(labelFor(workOrderStatusOptions, workOrder.status))}</strong>.
                    </p>
                    <div className="grid gap-2">
                        <Label htmlFor="status">{t('Move to')}</Label>
                        <SelectField
                            id="status"
                            value={data.status}
                            onChange={(v) => setData('status', v as WorkOrderStatus)}
                            options={nextStatuses}
                        />
                        <InputError message={errors.status} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="note">{t('Comment for the history')}</Label>
                        <Input
                            id="note"
                            value={data.note}
                            onChange={(e) => setData('note', e.target.value)}
                            placeholder={t('e.g. waiting for spare part')}
                        />
                        <InputError message={errors.note} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="notes">{t('Work notes')}</Label>
                        <Textarea id="notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} rows={3} />
                        <InputError message={errors.notes} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="machine_status" className="flex items-center gap-1.5">
                            {t('Machine status')}
                            <HelpTip topic="machineStatusField" />
                        </Label>
                        <SelectField
                            id="machine_status"
                            value={data.machine_status}
                            onChange={(v) => setData('machine_status', v)}
                            options={machineStatusOptions}
                            emptyLabel={t('Leave unchanged')}
                        />
                        <InputError message={errors.machine_status} />
                    </div>
                    <Button className="w-full" disabled={processing || !data.status}>
                        {t('Update status')}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
