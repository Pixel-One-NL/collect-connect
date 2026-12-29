import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';

import { cn } from '@/lib/cn';
import { trackSteps } from '@/lib/orderStatus';
import type { Order } from '@/types';

/** Horizontal tracker: Besteld → Ingepakt → Verzonden → Bezorgd. */
export default function OrderStatusTracker({ order }: { order: Order }) {
    const steps = trackSteps(order);

    return (
        <ol className="grid grid-cols-4 gap-2">
            {steps.map((step, index) => (
                <li key={step.key} aria-current={step.current ? 'step' : undefined} className="flex flex-col items-center gap-2 text-center">
                    <span className="flex w-full items-center">
                        <span className={cn('h-0.5 flex-1', index === 0 ? 'invisible' : steps[index - 1].done && step.done ? 'bg-success' : 'bg-line')} />
                        <span
                            className={cn(
                                'flex size-8 shrink-0 items-center justify-center rounded-full text-caption font-semibold transition-colors duration-(--duration-base)',
                                step.done ? 'bg-success text-white' : step.current ? 'bg-primary text-white' : 'bg-line-soft text-muted',
                            )}
                        >
                            {step.done ? <CheckIcon size={14} weight="bold" aria-hidden="true" /> : index + 1}
                        </span>
                        <span className={cn('h-0.5 flex-1', index === steps.length - 1 ? 'invisible' : step.done && steps[index + 1].done ? 'bg-success' : 'bg-line')} />
                    </span>
                    <span className={cn('text-caption font-semibold', step.done || step.current ? 'text-ink' : 'text-muted')}>
                        {step.label}
                        {step.done && <span className="sr-only"> (afgerond)</span>}
                    </span>
                </li>
            ))}
        </ol>
    );
}
