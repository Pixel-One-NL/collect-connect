import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { LinkSimpleIcon } from '@phosphor-icons/react/dist/csr/LinkSimple';
import { ShareNetworkIcon } from '@phosphor-icons/react/dist/csr/ShareNetwork';
import { useEffect, useState } from 'react';

import Button from '@/components/UI/Button';
import { toast } from '@/lib/toast';

/** Copy link, mail and (where supported) the native share sheet. */
export default function ShareButtons({ title, url }: { title: string; url: string }) {
    const [canShare, setCanShare] = useState(false);

    useEffect(() => setCanShare(typeof navigator.share === 'function'), []);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            toast({ type: 'success', title: 'Link gekopieerd', message: 'Plak hem waar je wilt.' });
        } catch {
            toast({ type: 'error', title: 'Kopiëren lukte niet', message: url });
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-semibold text-muted">Delen</span>
            <Button variant="secondary" size="sm" onClick={copy}>
                <LinkSimpleIcon size={16} aria-hidden="true" />
                Kopieer link
            </Button>
            <Button as="a" variant="secondary" size="sm" href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}>
                <EnvelopeSimpleIcon size={16} aria-hidden="true" />
                Mail
            </Button>
            {canShare && (
                <Button variant="secondary" size="sm" onClick={() => navigator.share({ title, url }).catch(() => undefined)}>
                    <ShareNetworkIcon size={16} aria-hidden="true" />
                    Delen…
                </Button>
            )}
        </div>
    );
}
