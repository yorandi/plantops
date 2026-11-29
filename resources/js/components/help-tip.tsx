import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { help, type HelpTopic } from '@/lib/help';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { CircleHelp } from 'lucide-react';

interface HelpTipProps {
    topic: HelpTopic;
    className?: string;
    side?: 'top' | 'right' | 'bottom' | 'left';
}

/**
 * Small "?" button that explains a page, section or field. Opens on click or
 * tap (works on phones, unlike a hover tooltip) and closes with Esc or a
 * click outside. Texts come from lib/help.ts.
 */
export default function HelpTip({ topic, className, side = 'bottom' }: HelpTipProps) {
    const { title, points } = help[topic];

    return (
        <Popover>
            <PopoverTrigger
                type="button"
                aria-label={t('Help: :topic', { topic: t(title) })}
                className={cn(
                    'text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex size-5 shrink-0 cursor-help items-center justify-center rounded-full align-middle transition-colors focus-visible:ring-2 focus-visible:outline-hidden',
                    className,
                )}
            >
                <CircleHelp className="size-4" />
            </PopoverTrigger>
            <PopoverContent side={side} align="start" className="space-y-2 text-sm font-normal">
                <p className="text-foreground font-semibold">{t(title)}</p>
                <ul className="text-muted-foreground list-disc space-y-1 pl-4 leading-relaxed">
                    {points.map((point) => (
                        <li key={point}>{t(point)}</li>
                    ))}
                </ul>
            </PopoverContent>
        </Popover>
    );
}
