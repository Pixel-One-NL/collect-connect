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
    /** `cart` hangs the message under the cart button in the header, except on phones. */
    place?: 'cart';
};

export type ToastData = {
    href?: string;
    hrefLabel?: string;
};

/** Distance between the cart button and the message; leaves room for the caret. */
const CART_GAP = 10;

/**
 * Places a message under the cart button: right edges aligned, caret pointing at the cart icon.
 * The icon is the anchor because the caret centres on it; the offsets make up the difference with
 * the button and are measured on every update, so the message follows the header.
 * Undefined when there is nothing to point at: on phones, in checkout or behind an open drawer.
 */
function cartPosition() {
    const button = document.querySelector('[data-cart-button]');
    const icon = button?.querySelector('[data-cart-icon]');

    if (!button || !icon || !window.matchMedia('(width >= 40rem)').matches || button.closest('[aria-hidden="true"], [inert]')) {
        return undefined;
    }

    return {
        anchor: icon,
        side: 'bottom' as const,
        align: 'end' as const,
        sideOffset: () => button.getBoundingClientRect().bottom - icon.getBoundingClientRect().bottom + CART_GAP,
        alignOffset: () => icon.getBoundingClientRect().right - button.getBoundingClientRect().right,
        collisionPadding: 16,
        positionMethod: 'fixed' as const,
    };
}

/** Global manager so toasts can be raised from hooks, router events and plain functions. */
export const toastManager = Toast.createToastManager();

/**
 * Shows a toast from client-side code. Server-side toasts use `App\Support\Toast`.
 * Repeating the same toast replaces it (and restarts its timer) instead of stacking.
 */
export function toast({ type = 'info', message, title, action, onAction, timeout, place }: ToastMessage): void {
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
        positionerProps: place === 'cart' ? cartPosition() : undefined,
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
