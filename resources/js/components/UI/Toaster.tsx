import { Toast } from '@base-ui/react/toast';
import { Link, router, usePage } from '@inertiajs/react';
import { XIcon } from '@phosphor-icons/react/dist/csr/X';
import { useEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { toast, toastManager, type ToastData, type ToastMessage } from '@/lib/toast';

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
        const isError = item.type === 'error';
        const data = item.data as ToastData | undefined;
        const anchored = Boolean(item.positionerProps?.anchor);

        const message = (
            <Toast.Root
                key={item.id}
                toast={item}
                swipeDirection={anchored ? ['right', 'up'] : ['right', 'down']}
                className={cn(
                    'pointer-events-auto relative w-full rounded-md text-white shadow-float',
                    isError ? 'bg-danger' : 'bg-ink',
                    '[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-swipe-movement-y))]',
                    'transition-[opacity,transform,translate] duration-(--duration-slow)',
                    anchored ? 'data-starting-style:-translate-y-1' : 'data-starting-style:translate-y-2',
                    'data-starting-style:opacity-0 data-ending-style:opacity-0',
                    'data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+110%))]',
                    'data-limited:hidden',
                )}
            >
                {anchored && <Toast.Arrow className={cn('size-4 rotate-45', isError ? 'bg-danger' : 'bg-ink', 'data-[side=bottom]:-top-1.5')} />}
                <Toast.Content className="flex items-start gap-3 p-4">
                    <div className="min-w-0 flex-1">
                        <Toast.Title className="text-body font-semibold" />
                        <Toast.Description className="line-clamp-3 text-body text-white/85" />
                        {(data?.href || item.actionProps) && (
                            <div className="mt-2 flex gap-3">
                                {data?.href && (
                                    <Link href={data.href} onClick={() => toastManager.close(item.id)} className="text-body font-semibold underline underline-offset-4 hover:no-underline">
                                        {data.hrefLabel}
                                    </Link>
                                )}
                                <Toast.Action className="cursor-pointer text-body font-semibold underline underline-offset-4 hover:no-underline" />
                            </div>
                        )}
                    </div>
                    <Toast.Close
                        aria-label="Melding sluiten"
                        className="-m-1 flex shrink-0 cursor-pointer rounded-md p-1 text-white/85 hover:text-white focus-visible:outline-white"
                    >
                        <XIcon size={16} />
                    </Toast.Close>
                </Toast.Content>
            </Toast.Root>
        );

        return anchored ? (
            <Toast.Positioner key={item.id} toast={item} className="z-60 w-72">
                {message}
            </Toast.Positioner>
        ) : (
            message
        );
    });
}

/**
 * Global toast region. Wrap the app once; raise toasts with `toast()` from
 * `@/lib/toast` or server-side with `App\Support\Toast`. F6 jumps into the region.
 * Messages with `place: 'cart'` hang under the cart button like a tooltip.
 */
export default function Toaster({ children }: { children?: ReactNode }) {
    return (
        <Toast.Provider toastManager={toastManager} limit={1}>
            {children}
            <FlashBridge />
            <Toast.Portal>
                <Toast.Viewport className="pointer-events-none fixed inset-x-4 bottom-4 z-60 flex flex-col-reverse gap-2 outline-none sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-29 sm:w-80 sm:flex-col">
                    <ToastList />
                </Toast.Viewport>
            </Toast.Portal>
        </Toast.Provider>
    );
}
