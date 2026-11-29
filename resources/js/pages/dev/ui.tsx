import { Head } from '@inertiajs/react';
import { DotsThreeIcon } from '@phosphor-icons/react/dist/csr/DotsThree';
import { GridFourIcon } from '@phosphor-icons/react/dist/csr/GridFour';
import { ListIcon } from '@phosphor-icons/react/dist/csr/List';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { PackageIcon } from '@phosphor-icons/react/dist/csr/Package';
import { PaletteIcon } from '@phosphor-icons/react/dist/csr/Palette';
import { TagIcon } from '@phosphor-icons/react/dist/csr/Tag';
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash';
import { useState, type ReactNode } from 'react';

import Accordion from '@/components/UI/Accordion';
import Alert from '@/components/UI/Alert';
import AlertDialog from '@/components/UI/AlertDialog';
import Breadcrumbs from '@/components/UI/Breadcrumbs';
import Button from '@/components/UI/Button';
import Card from '@/components/UI/Card';
import Checkbox from '@/components/UI/Checkbox';
import CheckboxGroup from '@/components/UI/CheckboxGroup';
import Chip from '@/components/UI/Chip';
import Collapsible from '@/components/UI/Collapsible';
import Dialog from '@/components/UI/Dialog';
import Drawer from '@/components/UI/Drawer';
import EmptyState from '@/components/UI/EmptyState';
import Input from '@/components/UI/Input';
import Mascot from '@/components/UI/Mascot';
import Menu from '@/components/UI/Menu';
import NumberField from '@/components/UI/NumberField';
import PasswordInput from '@/components/UI/PasswordInput';
import Popover from '@/components/UI/Popover';
import Price from '@/components/UI/Price';
import { Container, Kbd, Skeleton, StudDivider } from '@/components/UI/Primitives';
import Progress from '@/components/UI/Progress';
import RadioGroup, { RadioCard, RadioItem } from '@/components/UI/RadioGroup';
import ScrollArea from '@/components/UI/ScrollArea';
import SectionHeading from '@/components/UI/SectionHeading';
import Select from '@/components/UI/Select';
import RangeSlider from '@/components/UI/Slider';
import Stats from '@/components/UI/Stats';
import StepNav from '@/components/UI/StepNav';
import Steps from '@/components/UI/Steps';
import StockLabel from '@/components/UI/StockLabel';
import Swatch, { SwatchDot } from '@/components/UI/Swatch';
import Switch from '@/components/UI/Switch';
import Tabs from '@/components/UI/Tabs';
import Tag from '@/components/UI/Tag';
import Textarea from '@/components/UI/Textarea';
import ToggleGroup from '@/components/UI/ToggleGroup';
import Tooltip from '@/components/UI/Tooltip';
import { toast } from '@/lib/toast';

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="border-t border-line py-8">
            <h2 className="mb-4 text-h3 text-ink">{title}</h2>
            <div className="flex flex-wrap items-start gap-4">{children}</div>
        </section>
    );
}

export default function UiShowcase() {
    const [filters, setFilters] = useState<string[]>(['plates']);
    const [view, setView] = useState<Array<'grid' | 'list'>>(['grid']);
    const [shipping, setShipping] = useState('brievenbus');
    const [price, setPrice] = useState<[number, number]>([2, 50]);
    const [qty, setQty] = useState<number | null>(10);
    const [inStock, setInStock] = useState(true);
    const [drawer, setDrawer] = useState(false);
    const [sort, setSort] = useState('stock');

    return (
        <Container className="py-8">
            <Head title="UI kit" />
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'UI kit' }]} />
            <h1 className="mt-2 text-h1 text-ink">UI kit</h1>
            <p className="text-body-lg text-text">Every storefront primitive, for visual and keyboard checks.</p>

            <Section title="Buttons">
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="quiet">Quiet</Button>
                <Button variant="dark">Dark</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="link">Link</Button>
                <Button size="sm">Small</Button>
                <Button size="lg">Large</Button>
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
                <Tooltip label="Verwijderen">
                    <Button variant="quiet" iconOnly aria-label="Verwijderen">
                        <TrashIcon size={18} />
                    </Button>
                </Tooltip>
            </Section>

            <Section title="Form fields">
                <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Input label="E-mailadres" type="email" placeholder="je@voorbeeld.nl" description="Voor je track & trace." />
                    <Input label="Postcode" error="Vul een postcode in als 1234 AB." defaultValue="12" />
                    <Input label="Zoeken" hideLabel placeholder="Zoek op nummer" leading={<MagnifyingGlassIcon size={16} />} trailing={<Kbd>/</Kbd>} />
                    <PasswordInput label="Wachtwoord" />
                    <Select
                        label="Sorteer op"
                        value={sort}
                        onValueChange={setSort}
                        options={[
                            { value: 'stock', label: 'Meeste voorraad' },
                            { value: 'price_asc', label: 'Prijs laag–hoog' },
                            { value: 'price_desc', label: 'Prijs hoog–laag' },
                            { value: 'name', label: 'Naam A–Z' },
                        ]}
                    />
                    <Textarea label="Opmerking" optional maxLength={300} showCount defaultValue="" />
                </div>
            </Section>

            <Section title="Number field, slider, switches">
                <NumberField value={qty} onValueChange={setQty} max={56} aria-label="Aantal" />
                <NumberField size="sm" defaultValue={1} max={5} aria-label="Aantal klein" />
                <div className="w-64">
                    <p className="mb-2 text-body text-text">
                        Prijs: € {price[0] / 100} – € {price[1] / 100}
                    </p>
                    <RangeSlider value={price} onValueChange={setPrice} min={0} max={100} thumbLabels={['Minimumprijs', 'Maximumprijs']} />
                </div>
                <Switch label="Alleen op voorraad" checked={inStock} onCheckedChange={setInStock} />
                <Switch label="Nieuwsbrief" description="Eén mail per maand" />
            </Section>

            <Section title="Checkboxes, radios, toggles">
                <CheckboxGroup value={filters} onValueChange={setFilters} allValues={['plates', 'tiles', 'bricks']} aria-label="Categorie">
                    <Checkbox parent label="Alles" />
                    <Checkbox value="plates" label="Plates" count={1204} />
                    <Checkbox value="tiles" label="Tiles" count={588} />
                    <Checkbox value="bricks" label="Bricks" count={942} />
                </CheckboxGroup>
                <RadioGroup value={shipping} onValueChange={setShipping} aria-label="Verzending" className="w-80">
                    <RadioCard value="brievenbus">
                        <span className="font-semibold text-ink">PostNL brievenbuspakje</span>
                        <span className="block text-caption text-muted">€ 4,25 · past tot 2 cm</span>
                    </RadioCard>
                    <RadioCard value="pakket">
                        <span className="font-semibold text-ink">PostNL pakket</span>
                        <span className="block text-caption text-muted">€ 6,95 · met track & trace</span>
                    </RadioCard>
                </RadioGroup>
                <RadioGroup defaultValue="NL" aria-label="Land">
                    <RadioItem value="NL" label="Nederland" />
                    <RadioItem value="BE" label="België" />
                </RadioGroup>
                <ToggleGroup
                    aria-label="Weergave"
                    value={view}
                    onValueChange={(next) => next.length && setView(next)}
                    options={[
                        { value: 'grid', label: <GridFourIcon size={16} />, 'aria-label': 'Raster' },
                        { value: 'list', label: <ListIcon size={16} />, 'aria-label': 'Lijst' },
                    ]}
                />
            </Section>

            <Section title="Tabs">
                <Tabs look="pill" aria-label="Zoek op" items={['Nummer', 'Naam', 'Kleur', 'Set'].map((label) => ({ value: label, label }))} />
                <Tabs
                    className="w-full"
                    items={[
                        { value: 'a', label: 'Onderdelen', panel: <p className="py-4 text-body">Onderdelen paneel</p> },
                        { value: 'b', label: 'Minifiguren', panel: <p className="py-4 text-body">Minifiguren paneel</p> },
                    ]}
                />
            </Section>

            <Section title="Accordion & collapsible">
                <Accordion
                    className="w-full max-w-xl"
                    items={[
                        { value: '1', title: 'Hoe vind ik het onderdeelnummer?', content: 'Op veel steentjes staat het nummer klein ingedrukt.' },
                        { value: '2', title: 'Zijn het originele LEGO® onderdelen?', content: 'Ja.' },
                    ]}
                />
                <Collapsible trigger={(open) => <span className="font-semibold text-primary">{open ? 'Verberg' : 'Factuuradres is anders'}</span>}>
                    <p className="pt-3 text-body">Factuuradres velden…</p>
                </Collapsible>
            </Section>

            <Section title="Overlays">
                <Dialog trigger={<Button variant="secondary">Dialog</Button>} title="Inloggen" description="Log in om je gegevens te gebruiken." footer={<Button>Inloggen</Button>}>
                    <Input label="E-mailadres" />
                </Dialog>
                <AlertDialog
                    trigger={<Button variant="secondary">Alert dialog</Button>}
                    title="Mandje leegmaken?"
                    description="Je haalt alle onderdelen uit je mandje."
                    confirmLabel="Mandje leegmaken"
                    destructive
                    onConfirm={() => toast({ type: 'success', message: 'Mandje leeggemaakt' })}
                />
                <Button variant="secondary" onClick={() => setDrawer(true)}>
                    Drawer
                </Button>
                <Drawer open={drawer} onOpenChange={setDrawer} title="Mandje" footer={<Button className="w-full">Verder naar bestellen</Button>}>
                    <ScrollArea className="h-full">
                        <div className="space-y-2 p-4">
                            {Array.from({ length: 30 }, (_, index) => (
                                <p key={index} className="text-body">
                                    Regel {index + 1}
                                </p>
                            ))}
                        </div>
                    </ScrollArea>
                </Drawer>
                <Menu
                    trigger={
                        <Button variant="secondary" iconOnly aria-label="Meer acties">
                            <DotsThreeIcon size={18} />
                        </Button>
                    }
                    items={[
                        { label: 'Lijst exporteren', hint: 'CSV', onClick: () => toast({ message: 'Export gestart' }) },
                        { type: 'separator' },
                        { label: 'Mandje leegmaken', danger: true, icon: <TrashIcon size={16} />, onClick: () => undefined },
                    ]}
                />
                <Popover trigger={<Button variant="link">Waar vind ik het onderdeelnummer?</Button>} title="Onderdeelnummer">
                    Op de binnen- of onderkant van het steentje.
                </Popover>
                <Button
                    variant="secondary"
                    onClick={() =>
                        toast({ type: 'success', title: 'Toegevoegd aan je mandje', message: '10 × Plate 1 x 1 · Red', action: { label: 'Bekijk mandje', href: '/cart' } })
                    }
                >
                    Toast
                </Button>
                <Button
                    variant="secondary"
                    onClick={() => toast({ title: 'Verwijderd', message: 'Plate 1 x 1 uit je mandje', onAction: { label: 'Ongedaan maken', run: () => toast({ type: 'success', message: 'Teruggezet' }) } })}
                >
                    Undo toast
                </Button>
            </Section>

            <Section title="Feedback">
                <Alert tone="warning" title="2 onderdelen aangepast" className="w-full max-w-xl">
                    De voorraad is veranderd sinds je ze toevoegde.
                </Alert>
                <Alert tone="danger" compact>
                    Uitverkocht
                </Alert>
                <Progress value={68} label="Nog € 8,96 tot gratis verzending" className="w-80" />
                <div className="flex gap-2">
                    <Tag>Neutraal</Tag>
                    <Tag tone="primary">Uitgelicht</Tag>
                    <Tag tone="success">Betaald</Tag>
                    <Tag tone="warning">Ingepakt</Tag>
                    <Tag tone="danger">Geannuleerd</Tag>
                </div>
                <div className="flex flex-col gap-1">
                    <StockLabel stock={5691} />
                    <StockLabel stock={6} />
                    <StockLabel stock={0} />
                </div>
                <Skeleton className="h-20 w-40" />
            </Section>

            <Section title="Chips, swatches, price">
                <Chip href="/onderdelen">Basisstenen</Chip>
                <Chip active>Technic</Chip>
                <Chip onRemove={() => undefined} leading={<SwatchDot color={{ hex: 'C91A09' }} />}>
                    Red
                </Chip>
                <Swatch color={{ hex: 'C91A09' }} />
                <Swatch color={{ hex: 'F08F1C', name: 'Trans-Orange' }} size="lg" />
                <Price cents={3} />
                <Price cents={2029} size="lg" />
            </Section>

            <Section title="Content blocks">
                <SectionHeading eyebrow="Direct leverbaar" title="Basisonderdelen, ruim op voorraad" lead="Kies je aantal en zet ze direct in je mandje." href="/onderdelen" linkLabel="Alle onderdelen" className="w-full" />
                <Stats
                    className="w-full"
                    items={[
                        { icon: <PackageIcon size={20} />, label: 'onderdelen op voorraad', value: '13.613' },
                        { icon: <GridFourIcon size={20} />, label: 'categorieën', value: '76' },
                        { icon: <PaletteIcon size={20} />, label: 'kleuren', value: '80+' },
                        { icon: <TagIcon size={20} />, label: 'laagste prijs per stuk', value: '€ 0,02' },
                    ]}
                />
                <Steps items={[{ title: 'Zoek je set', text: 'Het setnummer staat op de doos.' }, { title: 'Bekijk wat er bij hoort' }, { title: 'Bestel alleen wat je mist' }]} />
                <StepNav current={1} steps={[{ label: 'Mandje', href: '/cart' }, { label: 'Gegevens' }, { label: 'Verzending' }, { label: 'Betalen' }]} />
                <Card interactive padded className="w-72">
                    <p className="text-h4 text-ink">Interactive card</p>
                    <p className="text-body text-text">Hover to lift.</p>
                </Card>
                <EmptyState mascot="ruimte" title="Je mandje is nog leeg" text="Zoek op onderdeelnummer, naam of kleur." action={<Button>Zoek onderdelen</Button>} className="w-full" />
                <div className="flex items-end gap-4">
                    {(['astronaut', 'duiker', 'monteur', 'ontdekker', 'raket'] as const).map((name) => (
                        <Mascot key={name} name={name} width={96} height={96} className="w-24" />
                    ))}
                </div>
                <StudDivider className="w-full" />
                <StudDivider tone="yellow" className="w-full" />
            </Section>

            <Section title="Motion">
                <p className="w-full text-body text-text">
                    All transitions use one ease-in-out curve with 120 / 200 / 280 ms. Hover the card, open the popups and drawer above, add a toast, and toggle the
                    OS “reduce motion” setting to compare.
                </p>
                <div className="animate-rise-in rounded-lg bg-tint p-4 text-body">rise-in</div>
                <div className="animate-fade-in rounded-lg bg-tint p-4 text-body">fade-in</div>
                <div key={String(qty)} className="animate-pulse-once rounded-full bg-primary px-3 py-1 text-caption font-bold text-white">
                    {qty}
                </div>
            </Section>
        </Container>
    );
}
