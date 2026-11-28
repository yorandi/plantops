import { cn } from '@/lib/utils';
import { type ReactNode } from 'react';

export type ChipTone = 'teal' | 'emerald' | 'sky' | 'violet' | 'red' | 'amber' | 'indigo';

const tones: Record<ChipTone, string> = {
    teal: 'bg-cyan-100 text-cyan-800 ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/25',
    emerald: 'bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25',
    sky: 'bg-sky-100 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/25',
    violet: 'bg-violet-100 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/25',
    red: 'bg-red-100 text-red-700 ring-red-200 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/25',
    amber: 'bg-amber-100 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25',
    indigo: 'bg-indigo-100 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/25',
};

/** Rounded square holding an icon, tinted by tone. */
export default function IconChip({ tone, children, className }: { tone: ChipTone; children: ReactNode; className?: string }) {
    return (
        <span
            className={cn(
                'inline-flex size-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset [&_svg]:size-5',
                tones[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
