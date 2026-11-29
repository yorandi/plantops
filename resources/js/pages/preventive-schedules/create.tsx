import PageHeader from '@/components/page-header';
import PreventiveScheduleForm from '@/components/preventive-schedule-form';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { type MachineSummary, type UserSummary } from '@/types/plantops';
import { Head } from '@inertiajs/react';
import { CalendarClock } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Preventive maintenance', href: '/preventive-schedules' },
    { title: 'Add schedule', href: '/preventive-schedules/create' },
];

interface Props {
    machines: MachineSummary[];
    technicians: UserSummary[];
    defaults: { machine_id: number | null };
}

export default function PreventiveScheduleCreate({ machines, technicians, defaults }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Add preventive schedule')} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="preventive"
                    icon={<CalendarClock />}
                    tone="indigo"
                    title={t('Add preventive schedule')}
                    description={t('A work order is created automatically on the due date, then the next due date moves forward by the interval.')}
                />
                <PreventiveScheduleForm machines={machines} technicians={technicians} defaultMachineId={defaults.machine_id} />
            </div>
        </AppLayout>
    );
}
