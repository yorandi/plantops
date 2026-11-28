import AppLogoIcon from '@/components/app-logo-icon';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import IconChip, { type ChipTone } from '@/components/icon-chip';
import LanguageSwitcher from '@/components/language-switcher';
import { MachineStatusBadge, PriorityBadge, WorkOrderStatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { t } from '@/lib/i18n';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CalendarClock, ClipboardList, Gauge, ShieldCheck } from 'lucide-react';
import { type ReactNode } from 'react';

const features: { icon: ReactNode; tone: ChipTone; title: string; body: string }[] = [
    {
        icon: <Gauge />,
        tone: 'teal',
        title: 'Downtime you can measure',
        body: 'Every machine status change opens or closes a downtime record. Availability and hours lost per machine come from real stops, split into unplanned and planned.',
    },
    {
        icon: <ClipboardList />,
        tone: 'violet',
        title: 'Work orders with a paper trail',
        body: 'Open → in progress → done, with who changed what and when. Technicians close the job and put the machine back to running in one step.',
    },
    {
        icon: <CalendarClock />,
        tone: 'indigo',
        title: 'Preventive maintenance on autopilot',
        body: 'Set a task to repeat every N days. The scheduler opens the work order on the due date, assigns the technician and moves the plan forward.',
    },
    {
        icon: <ShieldCheck />,
        tone: 'amber',
        title: 'Roles that match the shop floor',
        body: 'Admins run the system, supervisors plan the work, technicians report problems and update the jobs assigned to them.',
    },
];

const steps = [
    { title: 'Plan', body: 'A supervisor adds “Replace air filter, every 30 days” for the compressor.' },
    { title: 'Generate', body: 'On the due date the hourly scheduler opens a preventive work order for the assigned technician.' },
    { title: 'Close', body: 'The technician finishes the job; the history records it and the next due date is already set.' },
];

const demoAccounts = [
    ['Admin', 'admin@plantops.test'],
    ['Supervisor', 'supervisor@plantops.test'],
    ['Technician', 'budi@plantops.test'],
];

export default function Welcome() {
    const { auth, demoMode } = usePage<SharedData>().props;

    return (
        <>
            <Head title={t('Maintenance management for industrial plants')}>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>

            <div className="text-foreground relative min-h-screen overflow-hidden">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[640px] bg-[radial-gradient(60%_50%_at_75%_10%,rgba(6,182,212,0.22),transparent_70%),radial-gradient(45%_45%_at_15%_30%,rgba(99,102,241,0.18),transparent_70%)]"
                />
                <header className="glass sticky top-3 z-30 mx-3 mt-3 flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-6 lg:mx-auto">
                    <Link href={route('home')} className="flex items-center gap-2 font-semibold">
                        <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
                            <AppLogoIcon className="size-5 fill-current" />
                        </span>
                        {t('PlantOps')}
                    </Link>
                    <nav className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <AppearanceToggleDropdown />
                        {auth.user ? (
                            <Button asChild>
                                <Link href={route('dashboard')}>{t('Open dashboard')}</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href={route('login')}>{t('Log in')}</Link>
                                </Button>
                                {!demoMode && (
                                    <Button variant="outline" asChild className="hidden sm:inline-flex">
                                        <Link href={route('register')}>{t('Register')}</Link>
                                    </Button>
                                )}
                            </>
                        )}
                    </nav>
                </header>

                <main className="relative">
                    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
                        <div className="space-y-6">
                            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium tracking-wide text-cyan-800 uppercase dark:text-cyan-300">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                {t('Maintenance management')}
                            </p>
                            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                                {t('Keep the')}{' '}
                                <span className="bg-gradient-to-r from-cyan-600 via-teal-500 to-indigo-500 bg-clip-text text-transparent dark:from-cyan-400 dark:via-teal-300 dark:to-indigo-400">
                                    {t('line running.')}
                                </span>
                            </h1>
                            <p className="text-muted-foreground max-w-xl text-lg text-pretty">
                                {t(
                                    'PlantOps tracks every machine on the floor, turns breakdowns into accountable work orders, schedules preventive maintenance by itself, and shows where downtime is going.',
                                )}
                            </p>
                            <Button size="lg" asChild>
                                <Link href={auth.user ? route('dashboard') : route('login')}>
                                    {auth.user ? t('Open dashboard') : t('Try the demo')}
                                    <ArrowRight />
                                </Link>
                            </Button>
                            {!auth.user && (
                                <div className="glass max-w-md rounded-xl p-4 text-sm">
                                    <p className="mb-2 font-medium">{t('Demo accounts · password “password”')}</p>
                                    <dl className="grid grid-cols-[6rem_1fr] gap-y-1">
                                        {demoAccounts.map(([role, email]) => (
                                            <div key={email} className="contents">
                                                <dt className="text-muted-foreground">{t(role)}</dt>
                                                <dd className="font-mono text-xs leading-5 break-all">{email}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}
                        </div>

                        <ProductPreview />
                    </section>

                    <section className="relative border-t border-[var(--glass-border)]">
                        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:grid-cols-2 sm:px-6">
                            {features.map((f) => (
                                <div key={f.title} className="glass space-y-2 rounded-xl p-5 transition-transform hover:-translate-y-0.5">
                                    <IconChip tone={f.tone}>{f.icon}</IconChip>
                                    <h2 className="font-semibold">{t(f.title)}</h2>
                                    <p className="text-muted-foreground text-sm leading-relaxed">{t(f.body)}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="border-t border-[var(--glass-border)]">
                        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
                            <h2 className="mb-8 text-2xl font-semibold tracking-tight">{t('How preventive maintenance works')}</h2>
                            <ol className="grid gap-6 md:grid-cols-3">
                                {steps.map((s, i) => (
                                    <li key={s.title} className="glass rounded-xl p-5">
                                        <span className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 font-mono text-sm font-semibold text-white">
                                            {i + 1}
                                        </span>
                                        <h3 className="mt-3 font-semibold">{t(s.title)}</h3>
                                        <p className="text-muted-foreground mt-1 text-sm">{t(s.body)}</p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>
                </main>

                <footer className="text-muted-foreground mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm sm:flex-row sm:justify-between sm:px-6">
                    <span>{t('PlantOps · portfolio project')}</span>
                    <span>Laravel 12 · Inertia · React · TypeScript · Pest</span>
                </footer>
            </div>
        </>
    );
}

const previewMachines = [
    { code: 'CNC-02', name: 'CNC Turning Center', status: 'down' as const, wo: 'Spindle vibration and abnormal noise', time: '20h' },
    { code: 'INJ-02', name: 'Injection Molding 250T', status: 'down' as const, wo: 'Hydraulic pump leaking', time: '6h' },
    { code: 'SMT-03', name: 'Solder Paste Printer', status: 'maintenance' as const, wo: 'Squeegee pressure inconsistent', time: '2h' },
];

/** Static illustration of the app, built from the same badges the app uses. */
function ProductPreview() {
    return (
        <div aria-hidden className="relative">
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-cyan-500/30 via-teal-400/20 to-indigo-500/30 blur-xl" />
            <div className="glass relative rounded-xl p-4 sm:p-5">
                <div className="mb-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                        <p className="text-xs text-emerald-700 dark:text-emerald-300">{t('Machines running')}</p>
                        <p className="text-2xl font-semibold tabular-nums">11 / 14</p>
                    </div>
                    <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3">
                        <p className="text-xs text-cyan-700 dark:text-cyan-300">{t('Availability, 30 days')}</p>
                        <p className="text-2xl font-semibold tabular-nums">99.2%</p>
                    </div>
                </div>
                <p className="mb-2 text-sm font-medium">{t('Machines stopped now')}</p>
                <ul className="divide-y text-sm">
                    {previewMachines.map((m) => (
                        <li key={m.code} className="flex items-start justify-between gap-3 py-2.5">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono font-medium">{m.code}</span>
                                    <span className="text-muted-foreground hidden truncate sm:inline">{m.name}</span>
                                    <MachineStatusBadge status={m.status} />
                                </div>
                                <p className="text-muted-foreground mt-0.5 truncate text-xs">{t(m.wo)}</p>
                            </div>
                            <span className="shrink-0 font-semibold tabular-nums">{m.time}</span>
                        </li>
                    ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm">
                    <span className="font-mono text-xs">{t('WO-00016')}</span>
                    <span className="font-medium">{t('Conveyor & flux cleaning')}</span>
                    <PriorityBadge priority="medium" />
                    <WorkOrderStatusBadge status="open" />
                    <span className="text-muted-foreground flex items-center gap-1 text-xs">
                        <CalendarClock className="size-3" /> {t('preventive, every :days days', { days: 14 })}
                    </span>
                </div>
            </div>
        </div>
    );
}
