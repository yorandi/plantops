import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import SelectField from '@/components/select-field';
import { PriorityBadge, WorkOrderStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { priorityOptions, workOrderStatusOptions, type MachineSummary, type Paginated, type WorkOrder } from '@/types/plantops';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarClock, ClipboardList, Plus, Search, Wrench } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Work orders', href: '/work-orders' }];

interface Filters {
    search?: string;
    status?: string;
    priority?: string;
    machine?: string;
    scope?: string;
}

interface Props {
    workOrders: Paginated<WorkOrder>;
    filters: Filters;
    machines: MachineSummary[];
}

export default function WorkOrdersIndex({ workOrders, filters, machines }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (next: Filters) => {
        router.get(route('work-orders.index'), { ...filters, ...next }, { preserveState: true, replace: true });
    };

    const submitSearch: FormEventHandler = (e) => {
        e.preventDefault();
        applyFilters({ search });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Work orders" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    icon={<ClipboardList />}
                    tone="violet"
                    title="Work orders"
                    description="Corrective and preventive maintenance jobs."
                    actions={
                        <Button asChild>
                            <Link href={route('work-orders.create')}>
                                <Plus />
                                New work order
                            </Link>
                        </Button>
                    }
                />

                <div className="flex flex-col gap-3">
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        value={filters.scope ?? 'all'}
                        onValueChange={(scope) => scope && applyFilters({ scope: scope === 'all' ? '' : scope })}
                        className="justify-start"
                    >
                        <ToggleGroupItem value="all" className="px-3">
                            All
                        </ToggleGroupItem>
                        <ToggleGroupItem value="mine" className="px-3">
                            Assigned to me
                        </ToggleGroupItem>
                        <ToggleGroupItem value="overdue" className="px-3">
                            Overdue
                        </ToggleGroupItem>
                    </ToggleGroup>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <form onSubmit={submitSearch} className="relative">
                            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search title or WO-number..."
                                className="pl-9"
                            />
                        </form>
                        <SelectField
                            value={filters.status ?? ''}
                            onChange={(status) => applyFilters({ status })}
                            options={workOrderStatusOptions}
                            emptyLabel="All statuses"
                        />
                        <SelectField
                            value={filters.priority ?? ''}
                            onChange={(priority) => applyFilters({ priority })}
                            options={priorityOptions}
                            emptyLabel="All priorities"
                        />
                        <SelectField
                            value={filters.machine ?? ''}
                            onChange={(machine) => applyFilters({ machine })}
                            options={machines.map((m) => ({ value: String(m.id), label: `${m.code} · ${m.name}` }))}
                            emptyLabel="All machines"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">Work order</th>
                                <th className="px-4 py-3 font-medium">Machine</th>
                                <th className="px-4 py-3 font-medium">Technician</th>
                                <th className="px-4 py-3 font-medium">Priority</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Due</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {workOrders.data.map((wo) => (
                                <tr key={wo.id} className="hover:bg-muted/30">
                                    <td className="px-4 py-3">
                                        <Link href={route('work-orders.show', wo.id)} className="font-medium hover:underline">
                                            {wo.title}
                                        </Link>
                                        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                            <span className="font-mono">{wo.number}</span>
                                            <span>·</span>
                                            {wo.type === 'preventive' ? <CalendarClock className="size-3" /> : <Wrench className="size-3" />}
                                            <span className="capitalize">{wo.type}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        {wo.machine && (
                                            <Link href={route('machines.show', wo.machine.id)} className="hover:underline">
                                                <span className="font-mono">{wo.machine.code}</span>
                                            </Link>
                                        )}
                                    </td>
                                    <td className="text-muted-foreground px-4 py-3">{wo.assignee?.name ?? 'Unassigned'}</td>
                                    <td className="px-4 py-3">
                                        <PriorityBadge priority={wo.priority} />
                                    </td>
                                    <td className="px-4 py-3">
                                        <WorkOrderStatusBadge status={wo.status} />
                                    </td>
                                    <td className={cn('px-4 py-3 whitespace-nowrap', wo.is_overdue && 'font-medium text-red-600 dark:text-red-400')}>
                                        {formatDate(wo.due_date)}
                                        {wo.is_overdue && <div className="text-xs">Overdue</div>}
                                    </td>
                                </tr>
                            ))}
                            {workOrders.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                                        No work orders match these filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={workOrders} noun="work orders" />
            </div>
        </AppLayout>
    );
}
