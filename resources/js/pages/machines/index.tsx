import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import SelectField from '@/components/select-field';
import { MachineStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { t } from '@/lib/i18n';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { machineStatusOptions, type Machine, type Paginated } from '@/types/plantops';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Factory, Plus, Search } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Machines', href: '/machines' }];

interface Props {
    machines: Paginated<Machine>;
    filters: { search?: string; status?: string };
}

export default function MachinesIndex({ machines, filters }: Props) {
    const { auth } = usePage<SharedData>().props;
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (next: Props['filters']) => {
        router.get(route('machines.index'), { ...filters, ...next }, { preserveState: true, replace: true });
    };

    const submitSearch: FormEventHandler = (e) => {
        e.preventDefault();
        applyFilters({ search });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Machines')} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="machines"
                    icon={<Factory />}
                    tone="teal"
                    title={t('Machines')}
                    description={t('Every asset on the shop floor with its current status.')}
                    actions={
                        auth.can.createMachine && (
                            <Button asChild>
                                <Link href={route('machines.create')}>
                                    <Plus />
                                    {t('Add machine')}
                                </Link>
                            </Button>
                        )
                    }
                />

                <div className="flex flex-col gap-3 sm:flex-row">
                    <form onSubmit={submitSearch} className="relative flex-1">
                        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t('Search code, name or line...')}
                            className="pl-9"
                        />
                    </form>
                    <SelectField
                        value={filters.status ?? ''}
                        onChange={(status) => applyFilters({ status })}
                        options={machineStatusOptions}
                        emptyLabel={t('All statuses')}
                        className="sm:w-48"
                    />
                </div>

                <div className="glass overflow-x-auto rounded-xl">
                    <table className="w-full text-sm">
                        <thead className="text-muted-foreground border-b border-[var(--glass-border)] bg-white/40 text-left dark:bg-white/5">
                            <tr>
                                <th className="px-4 py-3 font-medium">{t('Code')}</th>
                                <th className="px-4 py-3 font-medium">{t('Machine')}</th>
                                <th className="px-4 py-3 font-medium">{t('Location')}</th>
                                <th className="px-4 py-3 font-medium">{t('Status')}</th>
                                <th className="px-4 py-3 text-right font-medium">{t('Open WOs')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {machines.data.map((machine) => (
                                <tr key={machine.id} className="transition-colors hover:bg-white/40 dark:hover:bg-white/5">
                                    <td className="px-4 py-3 font-mono font-medium">
                                        <Link href={route('machines.show', machine.id)} className="hover:underline">
                                            {machine.code}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link href={route('machines.show', machine.id)} className="hover:underline">
                                            {machine.name}
                                        </Link>
                                        {machine.manufacturer && <div className="text-muted-foreground text-xs">{machine.manufacturer}</div>}
                                    </td>
                                    <td className="text-muted-foreground px-4 py-3">{machine.location}</td>
                                    <td className="px-4 py-3">
                                        <MachineStatusBadge status={machine.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums">{machine.open_work_orders_count ?? 0}</td>
                                </tr>
                            ))}
                            {machines.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-muted-foreground px-4 py-10 text-center">
                                        {t('No machines match these filters.')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={machines} noun={t('machines')} />
            </div>
        </AppLayout>
    );
}
