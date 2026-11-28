import id from '@/lang/id';

export type Locale = 'en' | 'id';

const dictionaries: Record<Locale, Record<string, string>> = { en: {}, id };

let current: Locale = 'en';

/**
 * Called by the root render (app.tsx) with the locale the server shared, so
 * every component rendered after it sees the right language.
 */
export function setLocale(locale: unknown): void {
    current = locale === 'id' ? 'id' : 'en';
    if (typeof document !== 'undefined') document.documentElement.lang = current;
}

export function getLocale(): Locale {
    return current;
}

/**
 * Translate an English source string. Placeholders use Laravel's style:
 * t('Every :days days', { days: 7 }).
 */
export function t(key: string, replacements: Record<string, string | number> = {}): string {
    let text = dictionaries[current][key] ?? key;

    for (const [name, value] of Object.entries(replacements)) {
        text = text.replaceAll(`:${name}`, String(value));
    }

    return text;
}
