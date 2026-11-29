import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Container from '@/components/Container';
import Alert from '@/components/UI/Alert';
import Card from '@/components/UI/Card';
import Mascot from '@/components/UI/Mascot';

/** Centered card for login, register and password pages; shows the session status message. */
export default function AuthCard({ title, lead, footer, children }: { title: string; lead?: ReactNode; footer?: ReactNode; children: ReactNode }) {
    const { flash } = usePage().props;

    return (
        <>
            <Head title={title} />
            <div className="bg-tint">
                <Container className="flex items-center justify-center gap-12 py-12 lg:py-16">
                    <Card padded className="w-full max-w-md animate-rise-in p-6 sm:p-8">
                        <h1 className="text-h2 text-ink">{title}</h1>
                        {lead && <p className="mt-1 text-body text-text">{lead}</p>}
                        {flash.status && (
                            <Alert tone="success" className="mt-4">
                                {flash.status}
                            </Alert>
                        )}
                        <div className="mt-6">{children}</div>
                        {footer && <div className="mt-6 border-t border-line pt-4 text-body text-text">{footer}</div>}
                    </Card>
                    <Mascot name="astronaut" width={280} height={280} decorative className="hidden w-64 lg:block" />
                </Container>
            </div>
        </>
    );
}
