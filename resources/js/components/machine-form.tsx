import HelpTip from '@/components/help-tip';
import InputError from '@/components/input-error';
import SelectField from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { t } from '@/lib/i18n';
import { machineStatusOptions, type Machine, type MachineStatus } from '@/types/plantops';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function MachineForm({ machine }: { machine?: Machine }) {
    const { data, setData, post, put, processing, errors } = useForm({
        code: machine?.code ?? '',
        name: machine?.name ?? '',
        location: machine?.location ?? '',
        manufacturer: machine?.manufacturer ?? '',
        status: (machine?.status ?? 'running') as MachineStatus,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (machine) {
            put(route('machines.update', machine.id));
        } else {
            post(route('machines.store'));
        }
    };

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="code" className="flex items-center gap-1.5">
                        {t('Asset code')}
                        <HelpTip topic="assetCode" />
                    </Label>
                    <Input
                        id="code"
                        value={data.code}
                        onChange={(e) => setData('code', e.target.value)}
                        placeholder={t('CNC-03')}
                        required
                        autoFocus
                    />
                    <InputError message={errors.code} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="status">{t('Status')}</Label>
                    <SelectField
                        id="status"
                        value={data.status}
                        onChange={(v) => setData('status', v as MachineStatus)}
                        options={machineStatusOptions}
                    />
                    <InputError message={errors.status} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="name">{t('Machine name')}</Label>
                <Input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder={t('Vertical Machining Center')}
                    required
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="location">{t('Location / production line')}</Label>
                    <Input
                        id="location"
                        value={data.location}
                        onChange={(e) => setData('location', e.target.value)}
                        placeholder={t('SMT Line 1')}
                        required
                    />
                    <InputError message={errors.location} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="manufacturer">{t('Manufacturer')}</Label>
                    <Input
                        id="manufacturer"
                        value={data.manufacturer}
                        onChange={(e) => setData('manufacturer', e.target.value)}
                        placeholder={t('Optional')}
                    />
                    <InputError message={errors.manufacturer} />
                </div>
            </div>

            <div className="flex items-center gap-3">
                <Button disabled={processing}>{machine ? t('Save changes') : t('Add machine')}</Button>
                <Button variant="ghost" asChild>
                    <Link href={machine ? route('machines.show', machine.id) : route('machines.index')}>{t('Cancel')}</Link>
                </Button>
            </div>
        </form>
    );
}
