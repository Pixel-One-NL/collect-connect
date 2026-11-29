import { useForm, usePage } from '@inertiajs/react';
import { BellIcon } from '@phosphor-icons/react/dist/csr/Bell';

import Alert from '@/components/UI/Alert';
import Button from '@/components/UI/Button';
import Input from '@/components/UI/Input';
import { store } from '@/actions/App/Http/Controllers/StockNotificationController';

/** "Mail mij" form shown when a colour is sold out. */
export default function NotifyForm({ productId, label }: { productId: number; label: string }) {
    const { flash } = usePage().props;
    const form = useForm({ email: '' });

    return (
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface-soft p-4">
            <p className="text-body text-ink">
                <strong>{label}</strong> is uitverkocht. Laat je e-mailadres achter, dan mailen we je zodra hij weer leverbaar is.
            </p>
            {flash.status ? (
                <Alert tone="success">{flash.status}</Alert>
            ) : (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(store.url(productId), { preserveScroll: true, onSuccess: () => form.reset() });
                    }}
                    className="flex flex-wrap items-start gap-2"
                >
                    <Input
                        label="E-mailadres"
                        hideLabel
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="Je e-mailadres"
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                        error={form.errors.email}
                        className="min-w-48 flex-1"
                    />
                    <Button type="submit" loading={form.processing}>
                        <BellIcon size={16} />
                        Mail mij
                    </Button>
                </form>
            )}
        </div>
    );
}
