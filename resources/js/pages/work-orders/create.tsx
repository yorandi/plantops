import PageHeader from '@/components/page-header';
import WorkOrderForm from '@/components/work-order-form';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { type MachineSummary, type UserSummary } from '@/types/plantops';
import { Head } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Work orders', href: '/work-orders' },
    { title: 'New work order', href: '/work-orders/create' },
];

interface Props {
    machines: MachineSummary[];
    technicians: UserSummary[];
    defaults: { machine_id: number | null };
}

export default function WorkOrderCreate({ machines, technicians, defaults }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('New work order')} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="workOrderForm"
                    icon={<ClipboardList />}
                    tone="violet"
                    title={t('New work order')}
                    description={t('Report a breakdown or plan maintenance work on a machine.')}
                />
                <WorkOrderForm machines={machines} technicians={technicians} defaultMachineId={defaults.machine_id} />
            </div>
        </AppLayout>
    );
}
