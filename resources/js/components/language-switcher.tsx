import { getLocale, t, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { Languages } from 'lucide-react';

const locales: { value: Locale; label: string }[] = [
    { value: 'en', label: 'EN' },
    { value: 'id', label: 'ID' },
];

/** EN / ID switch. The choice is stored in a cookie by the server. */
export default function LanguageSwitcher({ className }: { className?: string }) {
    const current = getLocale();

    const change = (locale: Locale) => {
        if (locale === current) return;
        router.post(route('locale'), { locale }, { preserveScroll: true, preserveState: false });
    };

    return (
        <div role="group" aria-label={t('Language')} className={cn('bg-muted/60 flex items-center gap-0.5 rounded-md border p-0.5', className)}>
            <Languages className="text-muted-foreground mx-1 size-4" aria-hidden />
            {locales.map((locale) => (
                <button
                    key={locale.value}
                    type="button"
                    onClick={() => change(locale.value)}
                    aria-pressed={current === locale.value}
                    className={cn(
                        'rounded px-2 py-1 text-xs font-semibold transition-colors',
                        current === locale.value ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {locale.label}
                </button>
            ))}
        </div>
    );
}
