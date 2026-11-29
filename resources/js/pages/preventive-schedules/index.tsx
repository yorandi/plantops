import PageHeader from '@/components/page-header';
import { PriorityBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime, toDateInput } from '@/lib/format';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { type PreventiveSchedule } from '@/types/plantops';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarClock, Pencil, Play, Plus } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Preventive maintenance', href: '/preventive-schedules' }];

interface Props {
    schedules: PreventiveSchedule[];
    can: { create: boolean; manage: boolean };
}

function daysUntil(date: string): number {
    const today = toDateInput(new Date().toISOString());
    const ms = new Date(toDateInput(date)).getTime() - new Date(today).getTime();

    return Math.round(ms / 86_400_000);
}

function DueLabel({ schedule }: { schedule: PreventiveSchedule }) {
    if (!schedule.is_active) return <span className="text-muted-foreground">{t('Paused')}</span>;

    const days = daysUntil(schedule.next_due_date);
    const text = days < 0 ? t(':days day(s) overdue', { days: -days }) : days === 0 ? t('Due today') : t('in :days day(s)', { days });

    return (
        <span className={cn(days <= 0 ? 'font-medium text-red-600 dark:text-red-400' : days <= 3 ? 'text-amber-600 dark:text-amber-400' : '')}>
            {formatDate(schedule.next_due_date)}
            <span className="block text-xs">{text}</span>
        </span>
    );
}

export default function PreventiveSchedulesIndex({ schedules, can }: Props) {
    const [running, setRunning] = useState(false);
    const dueCount = schedules.filter((s) => s.is_active && daysUntil(s.next_due_date) <= 0).length;

    const generate = () => {
        router.post(
            route('preventive-schedules.generate'),
            {},
            { preserveScroll: true, onStart: () => setRunning(true), onFinish: () => setRunning(false) },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Preventive maintenance')} />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <PageHeader
                    help="preventive"
                    icon={<CalendarClock />}
                    tone="indigo"
                    title={t('Preventive maintenance')}
                    description={t('Recurring tasks per machine. The scheduler checks every hour and opens a work order when a task is due.')}
                    actions={
                        <>
                            {can.manage && (
                                <Button variant="outline" onClick={generate} disabled={running}>
                                    <Play />
                                    {t('Generate due work orders')}
                                    {dueCount > 0 ? ` (${dueCount})` : ''}
                                </Button>
                            )}
                            {can.create && (
                                <Button asChild>
                                    <Link href={route('preventive-schedules.create')}>
                                        <Plus />
                                        {t('Add schedule')}
                                    </Link>
                                </Button>
                            )}
                        </>
                    }
                />

                <div className="glass overflow-x-auto rounded-xl">
                    <table className="w-full text-sm">
                        <thead className="text-muted-foreground border-b border-[var(--glass-border)] bg-white/40 text-left dark:bg-white/5">
                            <tr>
                                <th className="px-4 py-3 font-medium">{t('Task')}</th>
                                <th className="px-4 py-3 font-medium">{t('Machine')}</th>
                                <th className="px-4 py-3 font-medium">{t('Interval')}</th>
                                <th className="px-4 py-3 font-medium">{t('Technician')}</th>
                                <th className="px-4 py-3 font-medium">{t('Next due')}</th>
                                <th className="px-4 py-3 font-medium">{t('Last generated')}</th>
                                {can.create && <th className="px-4 py-3" />}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {schedules.map((s) => (
                                <tr
                                    key={s.id}
                                    className={cn('transition-colors hover:bg-white/40 dark:hover:bg-white/5', !s.is_active && 'opacity-60')}
                                >
                                    <td className="px-4 py-3">
                                        <div className="font-medium">{s.title}</div>
                                        <PriorityBadge priority={s.priority} className="mt-1" />
                                    </td>
                                    <td className="px-4 py-3">
                                        {s.machine && (
                                            <Link href={route('machines.show', s.machine.id)} className="hover:underline">
                                                <span className="font-mono">{s.machine.code}</span>
                                                <span className="text-muted-foreground block text-xs">{s.machine.name}</span>
                                            </Link>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">{t('Every :days days', { days: s.interval_days })}</td>
                                    <td className="text-muted-foreground px-4 py-3">{s.assignee?.name ?? t('Unassigned')}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <DueLabel schedule={s} />
                                    </td>
                                    <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">{formatDateTime(s.last_generated_at)}</td>
                                    {can.create && (
                                        <td className="px-4 py-3 text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={route('preventive-schedules.edit', s.id)}>
                                                    <Pencil />
                                                    {t('Edit')}
                                                </Link>
                                            </Button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {schedules.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-muted-foreground px-4 py-10 text-center">
                                        {t('No preventive schedules yet.')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
