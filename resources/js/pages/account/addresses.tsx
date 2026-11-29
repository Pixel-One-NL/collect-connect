import { router, useForm } from '@inertiajs/react';
import { DotsThreeVerticalIcon } from '@phosphor-icons/react/dist/csr/DotsThreeVertical';
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus';
import { useMemo, useState } from 'react';

import AccountLayout from '@/components/Account/AccountLayout';
import AddressBlock from '@/components/Account/AddressBlock';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Checkbox from '@/components/UI/Checkbox';
import Dialog from '@/components/UI/Dialog';
import EmptyState from '@/components/UI/EmptyState';
import Input from '@/components/UI/Input';
import Menu from '@/components/UI/Menu';
import Select from '@/components/UI/Select';
import Tag from '@/components/UI/Tag';
import { countryName } from '@/lib/format';
import { toast } from '@/lib/toast';
import accountRoutes from '@/routes/account';
import type { Address } from '@/types';

type AddressForm = Omit<Address, 'id' | 'company' | 'phone' | 'line2' | 'house_number' | 'house_addition' | 'email'> & {
    company: string;
    email: string;
    phone: string;
    line2: string;
    house_number: string;
    house_addition: string;
};

const EMPTY: AddressForm = {
    name: '',
    company: '',
    email: '',
    phone: '',
    line1: '',
    house_number: '',
    house_addition: '',
    line2: '',
    postal_code: '',
    city: '',
    country_code: 'NL',
    is_default: false,
};

const toForm = (address: Address): AddressForm => ({
    name: address.name,
    company: address.company ?? '',
    email: address.email ?? '',
    phone: address.phone ?? '',
    line1: address.line1,
    house_number: address.house_number ?? '',
    house_addition: address.house_addition ?? '',
    line2: address.line2 ?? '',
    postal_code: address.postal_code,
    city: address.city,
    country_code: address.country_code,
    is_default: address.is_default,
});

export default function Addresses({ addresses, countries }: { addresses: Address[]; countries: string[] }) {
    const [editing, setEditing] = useState<Address | null>(null);
    const [open, setOpen] = useState(false);
    const form = useForm<AddressForm>(EMPTY);
    const countryOptions = useMemo(() => countries.map((code) => ({ value: code, label: countryName(code) })), [countries]);

    const openForm = (address: Address | null) => {
        setEditing(address);
        form.clearErrors();
        form.setData(address ? toForm(address) : { ...EMPTY, is_default: addresses.length === 0 });
        setOpen(true);
    };

    const submit = () => {
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) {
            form.patch(accountRoutes.addresses.update.url(editing.id), options);
        } else {
            form.post(accountRoutes.addresses.store.url(), options);
        }
    };

    const remove = (address: Address) => {
        router.delete(accountRoutes.addresses.destroy.url(address.id), {
            preserveScroll: true,
            onSuccess: () =>
                toast({
                    type: 'info',
                    title: 'Adres verwijderd',
                    message: `${address.name}, ${address.city}`,
                    onAction: {
                        label: 'Ongedaan maken',
                        run: () => router.post(accountRoutes.addresses.store.url(), toForm(address), { preserveScroll: true }),
                    },
                }),
        });
    };

    const field = (key: keyof AddressForm) => ({
        name: key,
        value: String(form.data[key] ?? ''),
        error: form.errors[key],
        onChange: (event: { target: { value: string } }) => form.setData(key, event.target.value as never),
    });

    return (
        <AccountLayout
            title="Adressen"
            breadcrumbs={[{ label: 'Adressen' }]}
            actions={
                addresses.length > 0 && (
                    <Button onClick={() => openForm(null)}>
                        <PlusIcon size={16} aria-hidden="true" />
                        Adres toevoegen
                    </Button>
                )
            }
        >
            {addresses.length === 0 ? (
                <EmptyState
                    mascot="ontdekker"
                    title="Nog geen adressen"
                    text="Sla een adres op, dan staat het bij het afrekenen al klaar."
                    action={<Button onClick={() => openForm(null)}>Adres toevoegen</Button>}
                />
            ) : (
                <ul className="grid gap-4 md:grid-cols-2">
                    {addresses.map((address) => (
                        <li key={address.id}>
                            <Card padded className="flex h-full items-start justify-between gap-3 transition-shadow duration-(--duration-base)">
                                <div className="flex flex-col gap-2">
                                    {address.is_default && <Tag tone="primary">Standaard</Tag>}
                                    <AddressBlock address={address} />
                                </div>
                                <Menu
                                    trigger={
                                        <Button variant="ghost" size="sm" iconOnly aria-label={`Acties voor ${address.name}, ${address.city}`}>
                                            <DotsThreeVerticalIcon size={18} aria-hidden="true" />
                                        </Button>
                                    }
                                    items={[
                                        { label: 'Bewerken', onClick: () => openForm(address) },
                                        ...(address.is_default
                                            ? []
                                            : [{ label: 'Maak standaard', onClick: () => router.patch(accountRoutes.addresses.default.url(address.id), {}, { preserveScroll: true }) }]),
                                        { type: 'separator' as const },
                                        { label: 'Verwijderen', danger: true, onClick: () => remove(address) },
                                    ]}
                                />
                            </Card>
                        </li>
                    ))}
                </ul>
            )}

            <Dialog
                open={open}
                onOpenChange={setOpen}
                size="lg"
                title={editing ? 'Adres bewerken' : 'Adres toevoegen'}
                footer={
                    <>
                        <Button variant="quiet" onClick={() => setOpen(false)}>
                            Annuleren
                        </Button>
                        <Button type="submit" form="address-form" loading={form.processing}>
                            Adres opslaan
                        </Button>
                    </>
                }
            >
                <form
                    id="address-form"
                    noValidate
                    className="grid gap-4 sm:grid-cols-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                >
                    <Input label="Naam" autoComplete="name" required className="sm:col-span-3" {...field('name')} />
                    <Input label="Bedrijf" autoComplete="organization" optional className="sm:col-span-3" {...field('company')} />
                    <Input label="Straat" autoComplete="address-line1" required className="sm:col-span-4" {...field('line1')} />
                    <Input label="Huisnummer" className="sm:col-span-2" {...field('house_number')} />
                    <Input label="Toevoeging" optional className="sm:col-span-2" {...field('house_addition')} />
                    <Input label="Adresregel 2" autoComplete="address-line2" optional className="sm:col-span-4" {...field('line2')} />
                    <Input label="Postcode" autoComplete="postal-code" required className="sm:col-span-2" {...field('postal_code')} />
                    <Input label="Plaats" autoComplete="address-level2" required className="sm:col-span-4" {...field('city')} />
                    <Select
                        label="Land"
                        options={countryOptions}
                        value={form.data.country_code}
                        onValueChange={(value) => form.setData('country_code', value)}
                        error={form.errors.country_code}
                        className="sm:col-span-2"
                    />
                    <Input label="E-mailadres" type="email" autoComplete="email" optional className="sm:col-span-2" {...field('email')} />
                    <Input label="Telefoon" type="tel" autoComplete="tel" optional className="sm:col-span-2" {...field('phone')} />
                    <Checkbox
                        label="Gebruik als standaardadres"
                        checked={form.data.is_default}
                        onCheckedChange={(value) => form.setData('is_default', value)}
                        disabled={editing?.is_default}
                        className="sm:col-span-6"
                    />
                </form>
            </Dialog>
        </AccountLayout>
    );
}
