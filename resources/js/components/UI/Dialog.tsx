import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import Button from './Button';
import { backdropMotion, dialogMotion } from './motion';

export type DialogProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Element that opens the dialog, e.g. `<Button>Inloggen</Button>`. */
    trigger?: ReactElement;
    title: ReactNode;
    description?: ReactNode;
    footer?: ReactNode;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    children?: ReactNode;
};

const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

export const backdropClasses = cn('fixed inset-0 z-50 bg-ink/50', backdropMotion);

/** Modal dialog with title, optional description and footer actions. */
export default function Dialog({ open, onOpenChange, trigger, title, description, footer, size = 'md', className, children }: DialogProps) {
    return (
        <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
            {trigger && <BaseDialog.Trigger render={trigger} />}
            <BaseDialog.Portal>
                <BaseDialog.Backdrop className={backdropClasses} />
                <BaseDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <BaseDialog.Popup
                        className={cn(
                            'flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-xl bg-surface shadow-float outline-none',
                            widths[size],
                            dialogMotion,
                            className,
                        )}
                    >
                        <div className="flex items-start gap-4 border-b border-line px-5 py-4">
                            <div className="min-w-0 flex-1">
                                <BaseDialog.Title className="text-h3 text-ink">{title}</BaseDialog.Title>
                                {description && <BaseDialog.Description className="mt-1 text-body text-muted">{description}</BaseDialog.Description>}
                            </div>
                            <BaseDialog.Close render={<Button variant="quiet" size="sm" iconOnly aria-label="Sluiten" />}>
                                <XIcon size={18} />
                            </BaseDialog.Close>
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
                        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
                    </BaseDialog.Popup>
                </BaseDialog.Viewport>
            </BaseDialog.Portal>
        </BaseDialog.Root>
    );
}

export const DialogClose = BaseDialog.Close;
