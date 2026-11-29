import PageHeader from '@/components/page-header';
import WorkOrderForm from '@/components/work-order-form';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { type MachineSummary, type UserSummary, type WorkOrder } from '@/types/plantops';
import { Head } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';

interface Props {
    workOrder: WorkOrder;
    machines: MachineSummary[];
    technicians: UserSummary[];
}

export default function WorkOrderEdit({ workOrder, machines, technicians }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Work orders', href: '/work-orders' },
        { title: workOrder.number, href: `/work-orders/${workOrder.id}` },
        { title: 'Edit', href: `/work-orders/${workOrder.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${workOrder.number}`} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="workOrderForm"
                    icon={<ClipboardList />}
                    tone="violet"
                    title={`Edit ${workOrder.number}`}
                    description={t('Status is changed from the work order page so every change lands in its history.')}
                />
                <WorkOrderForm workOrder={workOrder} machines={machines} technicians={technicians} />
            </div>
        </AppLayout>
    );
}
