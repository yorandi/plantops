import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { t } from '@/lib/i18n';
import { type Option } from '@/types/plantops';

const NONE = '__none__';

interface SelectFieldProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    options: Option[];
    placeholder?: string;
    /** Label of an extra "empty" choice that maps to ''. */
    emptyLabel?: string;
    className?: string;
}

/**
 * Thin wrapper over the starter kit Select that takes plain options and
 * supports an empty value (Radix does not allow '' as an item value).
 */
export default function SelectField({ id, value, onChange, options, placeholder, emptyLabel, className }: SelectFieldProps) {
    return (
        <Select value={value === '' ? (emptyLabel ? NONE : '') : value} onValueChange={(v) => onChange(v === NONE ? '' : v)}>
            <SelectTrigger id={id} className={className}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {emptyLabel && <SelectItem value={NONE}>{emptyLabel}</SelectItem>}
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {t(option.label)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
