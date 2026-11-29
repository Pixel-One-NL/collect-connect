import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Button from './Button';
import { backdropClasses } from './Dialog';
import { dialogMotion } from './motion';

export type AlertDialogProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: ReactElement;
    title: ReactNode;
    description: ReactNode;
    confirmLabel: ReactNode;
    cancelLabel?: ReactNode;
    onConfirm: () => void;
    destructive?: boolean;
};

/** Confirmation that needs an explicit answer, e.g. "Mandje leegmaken?". */
export default function AlertDialog({
    open,
    onOpenChange,
    trigger,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Annuleren',
    onConfirm,
    destructive = false,
}: AlertDialogProps) {
    return (
        <BaseAlertDialog.Root open={open} onOpenChange={onOpenChange}>
            {trigger && <BaseAlertDialog.Trigger render={trigger} />}
            <BaseAlertDialog.Portal>
                <BaseAlertDialog.Backdrop className={backdropClasses} />
                <BaseAlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <BaseAlertDialog.Popup className={cn('w-full max-w-sm rounded-xl bg-surface p-5 shadow-float outline-none', dialogMotion)}>
                        <BaseAlertDialog.Title className="text-h3 text-ink">{title}</BaseAlertDialog.Title>
                        <BaseAlertDialog.Description className="mt-2 text-body text-text">{description}</BaseAlertDialog.Description>
                        <div className="mt-5 flex justify-end gap-2">
                            <BaseAlertDialog.Close render={<Button variant="quiet" />}>{cancelLabel}</BaseAlertDialog.Close>
                            <BaseAlertDialog.Close render={<Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm} />}>
                                {confirmLabel}
                            </BaseAlertDialog.Close>
                        </div>
                    </BaseAlertDialog.Popup>
                </BaseAlertDialog.Viewport>
            </BaseAlertDialog.Portal>
        </BaseAlertDialog.Root>
    );
}
