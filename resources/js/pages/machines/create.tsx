import MachineForm from '@/components/machine-form';
import PageHeader from '@/components/page-header';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Factory } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Machines', href: '/machines' },
    { title: 'Add machine', href: '/machines/create' },
];

export default function MachineCreate() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Add machine')} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="machines"
                    icon={<Factory />}
                    tone="teal"
                    title={t('Add machine')}
                    description={t('Register a machine or asset so work orders and schedules can be tracked against it.')}
                />
                <MachineForm />
            </div>
        </AppLayout>
    );
}
