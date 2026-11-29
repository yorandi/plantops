import HelpTip from '@/components/help-tip';
import InputError from '@/components/input-error';
import SelectField from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toDateInput } from '@/lib/format';
import { t } from '@/lib/i18n';
import { priorityOptions, type MachineSummary, type PreventiveSchedule, type UserSummary, type WorkOrderPriority } from '@/types/plantops';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Props {
    schedule?: PreventiveSchedule;
    machines: MachineSummary[];
    technicians: UserSummary[];
    defaultMachineId?: number | null;
}

export default function PreventiveScheduleForm({ schedule, machines, technicians, defaultMachineId }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        machine_id: String(schedule?.machine_id ?? defaultMachineId ?? ''),
        title: schedule?.title ?? '',
        description: schedule?.description ?? '',
        interval_days: String(schedule?.interval_days ?? 30),
        next_due_date: toDateInput(schedule?.next_due_date) || toDateInput(new Date().toISOString()),
        assigned_to: schedule?.assigned_to ? String(schedule.assigned_to) : '',
        priority: (schedule?.priority ?? 'medium') as WorkOrderPriority,
        is_active: schedule?.is_active ?? true,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (schedule) {
            put(route('preventive-schedules.update', schedule.id));
        } else {
            post(route('preventive-schedules.store'));
        }
    };

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="machine_id">{t('Machine')}</Label>
                <SelectField
                    id="machine_id"
                    value={data.machine_id}
                    onChange={(v) => setData('machine_id', v)}
                    options={machines.map((m) => ({ value: String(m.id), label: `${m.code} · ${m.name}` }))}
                    placeholder={t('Select a machine')}
                />
                <InputError message={errors.machine_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="title">{t('Task')}</Label>
                <Input
                    id="title"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder={t('Replace air filter')}
                    required
                />
                <InputError message={errors.title} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">{t('Checklist / instructions')}</Label>
                <Textarea id="description" value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} />
                <InputError message={errors.description} />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="interval_days" className="flex items-center gap-1.5">
                        {t('Every (days)')}
                        <HelpTip topic="interval" />
                    </Label>
                    <Input
                        id="interval_days"
                        type="number"
                        min={1}
                        value={data.interval_days}
                        onChange={(e) => setData('interval_days', e.target.value)}
                        required
                    />
                    <InputError message={errors.interval_days} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="next_due_date" className="flex items-center gap-1.5">
                        {t('Next due date')}
                        <HelpTip topic="nextDueDate" />
                    </Label>
                    <Input
                        id="next_due_date"
                        type="date"
                        value={data.next_due_date}
                        onChange={(e) => setData('next_due_date', e.target.value)}
                        required
                    />
                    <InputError message={errors.next_due_date} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="assigned_to">{t('Default technician')}</Label>
                    <SelectField
                        id="assigned_to"
                        value={data.assigned_to}
                        onChange={(v) => setData('assigned_to', v)}
                        options={technicians.map((t) => ({ value: String(t.id), label: t.name }))}
                        emptyLabel={t('Unassigned')}
                    />
                    <InputError message={errors.assigned_to} />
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
            </div>

            <div className="flex items-center gap-3">
                <Checkbox id="is_active" checked={data.is_active} onCheckedChange={(checked) => setData('is_active', checked === true)} />
                <Label htmlFor="is_active">{t('Active (generate work orders automatically)')}</Label>
            </div>

            <div className="flex items-center gap-3">
                <Button disabled={processing}>{schedule ? t('Save changes') : t('Add schedule')}</Button>
                <Button variant="ghost" asChild>
                    <Link href={route('preventive-schedules.index')}>{t('Cancel')}</Link>
                </Button>
            </div>
        </form>
    );
}
