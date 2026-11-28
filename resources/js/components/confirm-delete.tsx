import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { t } from '@/lib/i18n';
import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

interface ConfirmDeleteProps {
    url: string;
    title: string;
    description: string;
    label?: string;
}

export default function ConfirmDelete({ url, title, description, label = t('Delete') }: ConfirmDeleteProps) {
    const [processing, setProcessing] = useState(false);

    const destroy = () => {
        router.delete(url, {
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="text-red-600 hover:text-red-700 dark:text-red-400">
                    <Trash2 />
                    {label}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="secondary">{t('Cancel')}</Button>
                    </DialogClose>
                    <Button variant="destructive" disabled={processing} onClick={destroy}>
                        {label}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
