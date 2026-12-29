import { Link } from '@inertiajs/react';
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check';

import { cn } from '@/lib/cn';

export type StepNavItem = { label: string; href?: string };

/** Checkout progress: Mandje → Gegevens → Verzending → Betalen. */
export default function StepNav({ steps, current, className }: { steps: StepNavItem[]; current: number; className?: string }) {
    return (
        <nav aria-label="Bestelstappen" className={className}>
            <ol className="flex items-center gap-2 overflow-x-auto text-caption sm:text-body">
                {steps.map((step, index) => {
                    const done = index < current;
                    const active = index === current;
                    const content = (
                        <>
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold transition-colors duration-(--duration-base)',
                                    done && 'bg-success text-white',
                                    active && 'bg-primary text-white',
                                    !done && !active && 'bg-line-soft text-muted',
                                )}
                            >
                                {done ? <CheckIcon size={12} weight="bold" /> : index + 1}
                            </span>
                            <span className={cn('whitespace-nowrap font-semibold', active ? 'text-ink' : 'text-muted')}>{step.label}</span>
                        </>
                    );

                    return (
                        <li key={step.label} aria-current={active ? 'step' : undefined} className="flex items-center gap-2">
                            {done && step.href ? (
                                <Link href={step.href} className="flex items-center gap-2 hover:underline">
                                    {content}
                                </Link>
                            ) : (
                                <span className="flex items-center gap-2">{content}</span>
                            )}
                            {index < steps.length - 1 && <span aria-hidden="true" className="h-px w-6 bg-line sm:w-10" />}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
