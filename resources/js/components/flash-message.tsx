import { t } from '@/lib/i18n';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function FlashMessage() {
    const { flash } = usePage<SharedData>().props;
    const [visible, setVisible] = useState(true);
    const message = flash?.success ?? flash?.error;

    useEffect(() => {
        setVisible(true);
        if (!message) return;
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
    }, [message, flash]);

    if (!message || !visible) return null;

    const isError = !flash?.success;

    return (
        <div
            role="status"
            className={
                isError
                    ? 'mx-4 mt-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200'
                    : 'mx-4 mt-4 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
            }
        >
            {isError ? <CircleAlert className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0" />}
            <p className="flex-1">{message}</p>
            <button type="button" onClick={() => setVisible(false)} className="opacity-60 hover:opacity-100" aria-label={t('Dismiss')}>
                <X className="size-4" />
            </button>
        </div>
    );
}
