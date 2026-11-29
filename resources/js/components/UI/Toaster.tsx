import { Toast } from '@base-ui/react/toast';
import { Link, router, usePage } from '@inertiajs/react';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info';
import { WarningCircleIcon } from '@phosphor-icons/react/dist/csr/WarningCircle';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import { useEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { toast, toastManager, type ToastData, type ToastMessage, type ToastType } from '@/lib/toast';

const icons: Record<ToastType, { icon: typeof InfoIcon; className: string }> = {
    success: { icon: CheckCircleIcon, className: 'text-success' },
    error: { icon: WarningCircleIcon, className: 'text-danger' },
    info: { icon: InfoIcon, className: 'text-primary' },
};

type FlashBag = { toast?: ToastMessage | null } | undefined;

/** Pushes server flash toasts (`App\Support\Toast`) into the client toast manager. */
function FlashBridge() {
    // Inertia v3 exposes flash data on the page object, not inside props.
    const flash = (usePage() as unknown as { flash?: FlashBag }).flash;
    const initial = useRef(flash?.toast);

    useEffect(() => {
        if (initial.current) {
            toast(initial.current);
        }
    }, []);

    useEffect(
        () =>
            router.on('flash', (event) => {
                const incoming = (event.detail.flash as FlashBag)?.toast;
                if (incoming) {
                    toast(incoming);
                }
            }),
        [],
    );

    return null;
}

function ToastList() {
    const { toasts } = Toast.useToastManager();

    return toasts.map((item) => {
        const style = icons[(item.type as ToastType) ?? 'info'] ?? icons.info;
        const Icon = style.icon;
        const data = item.data as ToastData | undefined;

        return (
            <Toast.Root
                key={item.id}
                toast={item}
                swipeDirection={['right', 'down']}
                className={cn(
                    'pointer-events-auto relative w-full overflow-hidden rounded-lg border border-line bg-surface shadow-float',
                    '[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-swipe-movement-y))]',
                    'transition-[opacity,transform] duration-(--duration-slow)',
                    'data-starting-style:translate-y-2 data-starting-style:opacity-0 data-ending-style:opacity-0',
                    'data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+110%))]',
                    'data-limited:hidden',
                )}
            >
                <Toast.Content className="flex items-start gap-3 p-4">
                    <Icon size={22} weight="fill" className={cn('shrink-0', style.className)} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                        <Toast.Title className="text-body font-semibold text-ink" />
                        <Toast.Description className="line-clamp-3 text-body text-text" />
                        {(data?.href || item.actionProps) && (
                            <div className="mt-2 flex gap-3">
                                {data?.href && (
                                    <Link href={data.href} onClick={() => toastManager.close(item.id)} className="text-body font-semibold text-primary hover:underline">
                                        {data.hrefLabel}
                                    </Link>
                                )}
                                <Toast.Action className="cursor-pointer text-body font-semibold text-primary hover:underline" />
                            </div>
                        )}
                    </div>
                    <Toast.Close
                        aria-label="Melding sluiten"
                        className="-m-1 flex shrink-0 cursor-pointer rounded-md p-1 text-muted transition-colors duration-(--duration-fast) hover:bg-surface-soft hover:text-ink"
                    >
                        <XIcon size={16} />
                    </Toast.Close>
                </Toast.Content>
            </Toast.Root>
        );
    });
}

/**
 * Global toast region. Wrap the app once; raise toasts with `toast()` from
 * `@/lib/toast` or server-side with `App\Support\Toast`. F6 jumps into the region.
 */
export default function Toaster({ children }: { children?: ReactNode }) {
    return (
        <Toast.Provider toastManager={toastManager} limit={3}>
            {children}
            <FlashBridge />
            <Toast.Portal>
                <Toast.Viewport className="pointer-events-none fixed inset-x-4 bottom-4 z-60 flex flex-col-reverse gap-2 outline-none sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-20 sm:w-96 sm:flex-col">
                    <ToastList />
                </Toast.Viewport>
            </Toast.Portal>
        </Toast.Provider>
    );
}
