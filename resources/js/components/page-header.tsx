import IconChip, { type ChipTone } from '@/components/icon-chip';
import { type ReactNode } from 'react';

interface PageHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    icon?: ReactNode;
    tone?: ChipTone;
}

export default function PageHeader({ title, description, actions, icon, tone = 'teal' }: PageHeaderProps) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
                {icon && <IconChip tone={tone}>{icon}</IconChip>}
                <div className="min-w-0 space-y-1">
                    <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
                    {description && <div className="text-muted-foreground text-sm">{description}</div>}
                </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
