import { useState } from 'react';

import { cn } from '@/lib/cn';

export type MascotName = 'astronaut' | 'duiker' | 'monteur' | 'ontdekker' | 'raket' | 'ruimte';

const alts: Record<MascotName, string> = {
    astronaut: 'Collect2Connect-mascotte: een astronaut van bouwsteentjes',
    duiker: 'Collect2Connect-mascotte: een duikrobot van bouwsteentjes',
    monteur: 'Collect2Connect-mascotte: een monteur van bouwsteentjes met gereedschapsriem',
    ontdekker: 'Collect2Connect-mascotte: een ontdekker van bouwsteentjes',
    raket: 'Collect2Connect-mascotte: een raket van bouwsteentjes',
    ruimte: 'Collect2Connect-mascottes: twee ruimtevaarders van bouwsteentjes',
};

/** Brand mascot illustration; fades in once loaded and never shifts layout. */
export default function Mascot({
    name,
    width,
    height,
    decorative = false,
    priority = false,
    className,
}: {
    name: MascotName;
    width: number;
    height: number;
    /** Hide from assistive tech when it adds nothing to the content. */
    decorative?: boolean;
    priority?: boolean;
    className?: string;
}) {
    const [loaded, setLoaded] = useState(false);

    return (
        <img
            src={`/images/mascots/${name}.webp`}
            alt={decorative ? '' : alts[name]}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            onLoad={() => setLoaded(true)}
            className={cn('h-auto object-contain', name === 'raket' && '[mask-image:linear-gradient(black_80%,transparent_98%)]', ' transition-opacity duration-(--duration-slow)', loaded ? 'opacity-100' : 'opacity-0', className)}
        />
    );
}
