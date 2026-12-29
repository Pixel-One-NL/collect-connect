import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown';
import { useEffect, useState } from 'react';

import Collapsible from '@/components/UI/Collapsible';
import { cn } from '@/lib/cn';

export type TocEntry = { id: string; text: string; level: number };

/** Tracks which heading is currently in view. */
function useActiveHeading(ids: string[]): string | null {
    const [active, setActive] = useState<string | null>(ids[0] ?? null);

    useEffect(() => {
        const elements = ids.map((id) => document.getElementById(id)).filter((element): element is HTMLElement => element !== null);
        if (elements.length === 0) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]) {
                    setActive(visible[0].target.id);
                }
            },
            { rootMargin: '-100px 0px -60% 0px' },
        );
        elements.forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, [ids]);

    return active;
}

function TocLinks({ entries, active }: { entries: TocEntry[]; active: string | null }) {
    return (
        <ol className="flex flex-col gap-0.5 border-l border-line">
            {entries.map((entry) => (
                <li key={entry.id}>
                    <a
                        href={`#${entry.id}`}
                        aria-current={entry.id === active ? 'location' : undefined}
                        className={cn(
                            '-ml-px block border-l-2 py-1 text-body transition-colors duration-(--duration-fast)',
                            entry.level === 3 ? 'pl-6' : 'pl-3',
                            entry.id === active ? 'border-primary font-semibold text-primary' : 'border-transparent text-text hover:text-ink',
                        )}
                    >
                        {entry.text}
                    </a>
                </li>
            ))}
        </ol>
    );
}

/** Table of contents: sticky list on desktop, collapsible on mobile. */
export default function PageToc({ entries, className }: { entries: TocEntry[]; className?: string }) {
    const active = useActiveHeading(entries.map((entry) => entry.id));

    if (entries.length === 0) {
        return null;
    }

    return (
        <nav aria-label="Inhoudsopgave" className={className}>
            <div className="hidden lg:block">
                <p className="mb-3 text-body font-semibold text-ink">Op deze pagina</p>
                <TocLinks entries={entries} active={active} />
            </div>
            <Collapsible
                className="rounded-md border border-line bg-surface p-3 lg:hidden"
                triggerClassName="flex w-full items-center justify-between text-body font-semibold text-ink"
                trigger={(open) => (
                    <>
                        Op deze pagina
                        <CaretDownIcon size={16} aria-hidden="true" className={cn('transition-transform duration-(--duration-base)', open && 'rotate-180')} />
                    </>
                )}
                panelClassName="pt-3"
            >
                <TocLinks entries={entries} active={active} />
            </Collapsible>
        </nav>
    );
}
