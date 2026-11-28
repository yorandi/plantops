import { getLocale } from '@/lib/i18n';

const intlLocale = () => (getLocale() === 'id' ? 'id-ID' : 'en-GB');

const dateFormatter = () => new Intl.DateTimeFormat(intlLocale(), { day: '2-digit', month: 'short', year: 'numeric' });
const dateTimeFormatter = () =>
    new Intl.DateTimeFormat(intlLocale(), {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

/**
 * Dates without time ("2026-11-28" or a midnight timestamp) are read as
 * calendar dates so they never shift a day with the browser timezone.
 */
function parseDate(value: string): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?Z)?$/.exec(value);

    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value);
}

export function formatDate(value: string | null | undefined): string {
    return value ? dateFormatter().format(parseDate(value)) : '-';
}

export function formatDateTime(value: string | null | undefined): string {
    return value ? dateTimeFormatter().format(new Date(value)) : '-';
}

/** 135 -> "2h 15m" (Indonesian: "2j 15m", days "1h" = hari). */
export function formatDuration(minutes: number): string {
    const [d, h, m] = getLocale() === 'id' ? ['h', 'j', 'm'] : ['d', 'h', 'm'];
    const total = Math.round(minutes);
    if (total < 60) return `${total}${m}`;

    const days = Math.floor(total / 1440);
    const hours = Math.floor((total % 1440) / 60);
    const mins = total % 60;

    if (days > 0) return `${days}${d} ${hours}${h}`;
    return mins ? `${hours}${h} ${mins}${m}` : `${hours}${h}`;
}

/** Date input value ("YYYY-MM-DD") from an API date. */
export function toDateInput(value: string | null | undefined): string {
    if (!value) return '';
    const d = parseDate(value);
    const pad = (n: number) => String(n).padStart(2, '0');

    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
