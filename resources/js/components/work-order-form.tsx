import HelpTip from '@/components/help-tip';
import InputError from '@/components/input-error';
import SelectField from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toDateInput } from '@/lib/format';
import { t } from '@/lib/i18n';
import {
    priorityOptions,
    workOrderTypeOptions,
    type MachineSummary,
    type UserSummary,
    type WorkOrder,
    type WorkOrderPriority,
    type WorkOrderType,
} from '@/types/plantops';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Props {
    workOrder?: WorkOrder;
    machines: MachineSummary[];
    technicians: UserSummary[];
    defaultMachineId?: number | null;
}

export default function WorkOrderForm({ workOrder, machines, technicians, defaultMachineId }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        title: workOrder?.title ?? '',
        description: workOrder?.description ?? '',
        machine_id: String(workOrder?.machine_id ?? defaultMachineId ?? ''),
        assigned_to: workOrder?.assigned_to ? String(workOrder.assigned_to) : '',
        type: (workOrder?.type ?? 'corrective') as WorkOrderType,
        priority: (workOrder?.priority ?? 'medium') as WorkOrderPriority,
        due_date: toDateInput(workOrder?.due_date),
        notes: workOrder?.notes ?? '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (workOrder) {
            put(route('work-orders.update', workOrder.id));
        } else {
            post(route('work-orders.store'));
        }
    };

    const machineOptions = machines.map((m) => ({ value: String(m.id), label: `${m.code} · ${m.name}${m.status === 'down' ? ' (down)' : ''}` }));
    const technicianOptions = technicians.map((t) => ({ value: String(t.id), label: t.name }));

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="title">{t('Title')}</Label>
                <Input
                    id="title"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder={t('Hydraulic oil leak at main pump')}
                    required
                    autoFocus
                />
                <InputError message={errors.title} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="machine_id">{t('Machine')}</Label>
                <SelectField
                    id="machine_id"
                    value={data.machine_id}
                    onChange={(v) => setData('machine_id', v)}
                    options={machineOptions}
                    placeholder={t('Select a machine')}
                />
                <InputError message={errors.machine_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">{t('Description')}</Label>
                <Textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    placeholder={t('What happened, symptoms, alarms shown...')}
                    rows={4}
                />
                <InputError message={errors.description} />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="type">{t('Type')}</Label>
                    <SelectField id="type" value={data.type} onChange={(v) => setData('type', v as WorkOrderType)} options={workOrderTypeOptions} />
                    <InputError message={errors.type} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="priority" className="flex items-center gap-1.5">
                        {t('Priority')}
                        <HelpTip topic="priority" />
                    </Label>
                    <SelectField
                        id="priority"
                        value={data.priority}
                        onChange={(v) => setData('priority', v as WorkOrderPriority)}
                        options={priorityOptions}
                    />
                    <InputError message={errors.priority} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="assigned_to">{t('Assigned technician')}</Label>
                    <SelectField
                        id="assigned_to"
                        value={data.assigned_to}
                        onChange={(v) => setData('assigned_to', v)}
                        options={technicianOptions}
                        emptyLabel={t('Unassigned')}
                    />
                    <InputError message={errors.assigned_to} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="due_date">{t('Due date')}</Label>
                    <Input id="due_date" type="date" value={data.due_date} onChange={(e) => setData('due_date', e.target.value)} />
                    <InputError message={errors.due_date} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="notes">{t('Notes')}</Label>
                <Textarea
                    id="notes"
                    value={data.notes}
                    onChange={(e) => setData('notes', e.target.value)}
                    placeholder={t('Spare parts, findings...')}
                    rows={3}
                />
                <InputError message={errors.notes} />
            </div>

            <div className="flex items-center gap-3">
                <Button disabled={processing}>{workOrder ? t('Save changes') : t('Create work order')}</Button>
                <Button variant="ghost" asChild>
                    <Link href={workOrder ? route('work-orders.show', workOrder.id) : route('work-orders.index')}>{t('Cancel')}</Link>
                </Button>
            </div>
        </form>
    );
}
