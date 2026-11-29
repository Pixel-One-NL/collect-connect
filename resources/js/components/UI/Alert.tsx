import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info';
import { WarningIcon } from '@phosphor-icons/react/dist/csr/Warning';
import { XCircleIcon } from '@phosphor-icons/react/dist/csr/XCircle';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const tones: Record<AlertTone, { box: string; icon: typeof InfoIcon; iconClass: string }> = {
    info: { box: 'bg-tint border-tint-line', icon: InfoIcon, iconClass: 'text-primary' },
    success: { box: 'bg-success-soft border-success/20', icon: CheckCircleIcon, iconClass: 'text-success' },
    warning: { box: 'bg-warning-soft border-warning/20', icon: WarningIcon, iconClass: 'text-warning' },
    danger: { box: 'bg-danger-soft border-danger/20', icon: XCircleIcon, iconClass: 'text-danger' },
};

export type AlertProps = {
    tone?: AlertTone;
    title?: ReactNode;
    action?: ReactNode;
    /** `status` (polite) by default; `alert` for errors that need attention now. */
    role?: 'status' | 'alert';
    compact?: boolean;
    className?: string;
    children?: ReactNode;
};

/** Inline message box (stock changes, errors, hints). */
export default function Alert({ tone = 'info', title, action, role = 'status', compact = false, className, children }: AlertProps) {
    const style = tones[tone];
    const Icon = style.icon;

    return (
        <div role={role} className={cn('flex items-start gap-3 rounded-md border text-body text-ink', compact ? 'p-2.5' : 'p-3.5', style.box, className)}>
            <Icon size={18} weight="fill" className={cn('mt-0.5 shrink-0', style.iconClass)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
                {title && <p className="font-semibold">{title}</p>}
                {children && <div className={title ? 'text-text' : undefined}>{children}</div>}
            </div>
            {action}
        </div>
    );
}
