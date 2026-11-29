import { Toast } from '@base-ui/react/toast';

export type ToastType = 'success' | 'error' | 'info';

export type ToastMessage = {
    type?: ToastType;
    message: string;
    title?: string;
    /** Link action, e.g. "Bekijk mandje". */
    action?: { label: string; href: string };
    /** Button action that runs a callback, e.g. "Ongedaan maken". */
    onAction?: { label: string; run: () => void };
    /** Milliseconds before auto dismiss; 0 keeps it open. */
    timeout?: number;
};

export type ToastData = {
    href?: string;
    hrefLabel?: string;
};

/** Global manager so toasts can be raised from hooks, router events and plain functions. */
export const toastManager = Toast.createToastManager();

/**
 * Shows a toast from client-side code. Server-side toasts use `App\Support\Toast`.
 * Repeating the same toast replaces it (and restarts its timer) instead of stacking.
 */
export function toast({ type = 'info', message, title, action, onAction, timeout }: ToastMessage): void {
    if (!message) {
        return;
    }

    const id = `${type}|${title ?? ''}|${message}`;
    const options = {
        id,
        type,
        title,
        description: message,
        timeout,
        priority: type === 'error' ? ('high' as const) : ('low' as const),
        data: { href: action?.href, hrefLabel: action?.label } satisfies ToastData,
        actionProps: onAction
            ? {
                  children: onAction.label,
                  onClick: () => {
                      onAction.run();
                      toastManager.close(id);
                  },
              }
            : undefined,
    };

    // Adding with an existing id upserts the toast, so repeats restart instead of stacking.
    toastManager.add(options);
}
