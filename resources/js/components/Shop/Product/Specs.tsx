import type { ProductAttribute } from '@/types';

/** Definition list of part attributes. */
export default function Specs({ attributes, setCount }: { attributes: ProductAttribute[]; setCount?: number }) {
    const rows = attributes.filter((attribute) => attribute.label !== 'Voorraad' && attribute.label !== 'Type');

    return (
        <section aria-labelledby="specs-heading" className="rounded-lg border border-line p-4">
            <h2 id="specs-heading" className="mb-2 text-h4 text-ink">
                Specificaties
            </h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-body">
                {rows.map((attribute) => (
                    <div key={attribute.label} className="contents">
                        <dt className="text-muted">{attribute.label}</dt>
                        <dd className="text-ink">
                            {attribute.label === 'Rebrickable' ? (
                                <a href={`https://rebrickable.com/parts/${attribute.value}/`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                    {attribute.value}
                                </a>
                            ) : (
                                attribute.value
                            )}
                        </dd>
                    </div>
                ))}
                {setCount !== undefined && setCount > 0 && (
                    <div className="contents">
                        <dt className="text-muted">Komt voor in</dt>
                        <dd className="text-ink">
                            <a href="#sets" className="text-primary hover:underline">
                                {setCount} {setCount === 1 ? 'set' : 'sets'}
                            </a>
                        </dd>
                    </div>
                )}
            </dl>
        </section>
    );
}
