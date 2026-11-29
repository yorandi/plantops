import MachineForm from '@/components/machine-form';
import PageHeader from '@/components/page-header';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem } from '@/types';
import { type Machine } from '@/types/plantops';
import { Head } from '@inertiajs/react';
import { Factory } from 'lucide-react';

export default function MachineEdit({ machine }: { machine: Machine }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Machines', href: '/machines' },
        { title: machine.code, href: `/machines/${machine.id}` },
        { title: 'Edit', href: `/machines/${machine.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${machine.code}`} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="machines"
                    icon={<Factory />}
                    tone="teal"
                    title={`Edit ${machine.code}`}
                    description={t('Changing the status to Down or Maintenance starts a downtime record; back to Running closes it.')}
                />
                <MachineForm machine={machine} />
            </div>
        </AppLayout>
    );
}
