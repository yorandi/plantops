import ConfirmDelete from '@/components/confirm-delete';
import PageHeader from '@/components/page-header';
import PreventiveScheduleForm from '@/components/preventive-schedule-form';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { type MachineSummary, type PreventiveSchedule, type UserSummary } from '@/types/plantops';
import { Head } from '@inertiajs/react';
import { CalendarClock } from 'lucide-react';

interface Props {
    schedule: PreventiveSchedule;
    machines: MachineSummary[];
    technicians: UserSummary[];
}

export default function PreventiveScheduleEdit({ schedule, machines, technicians }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Preventive maintenance', href: '/preventive-schedules' },
        { title: 'Edit schedule', href: `/preventive-schedules/${schedule.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Edit preventive schedule')} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="preventive"
                    icon={<CalendarClock />}
                    tone="indigo"
                    title={t('Edit preventive schedule')}
                    description={schedule.title}
                    actions={
                        <ConfirmDelete
                            url={route('preventive-schedules.destroy', schedule.id)}
                            title={t('Delete this schedule?')}
                            description={t('No new work orders will be generated. Work orders created earlier are kept.')}
                        />
                    }
                />
                <PreventiveScheduleForm schedule={schedule} machines={machines} technicians={technicians} />
            </div>
        </AppLayout>
    );
}
