import HelpTip from '@/components/help-tip';
import IconChip, { type ChipTone } from '@/components/icon-chip';
import { type HelpTopic } from '@/lib/help';
import { type ReactNode } from 'react';

interface PageHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    icon?: ReactNode;
    tone?: ChipTone;
    /** Adds a "?" next to the title explaining the page. */
    help?: HelpTopic;
}

export default function PageHeader({ title, description, actions, icon, tone = 'teal', help }: PageHeaderProps) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
                {icon && <IconChip tone={tone}>{icon}</IconChip>}
                <div className="min-w-0 space-y-1">
                    <h1 className="flex items-center gap-1.5 text-xl font-semibold tracking-tight">
                        <span>{title}</span>
                        {help && <HelpTip topic={help} />}
                    </h1>
                    {description && <div className="text-muted-foreground text-sm">{description}</div>}
                </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
