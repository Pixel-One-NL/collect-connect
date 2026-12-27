import Alert from '@/components/UI/Alert';

export type ProductSafetyInfo = {
    manufacturer: { name: string; address: string; email: string };
    warning: string | null;
};

/** Manufacturer details and safety warning, required for online offers by the EU product safety regulation. */
export default function ProductSafety({ manufacturer, warning }: ProductSafetyInfo) {
    return (
        <section aria-labelledby="safety-heading" className="border-t border-line pt-5 text-body text-text">
            <h2 id="safety-heading" className="mb-2 text-h4 text-ink">
                Productveiligheid
            </h2>
            {warning && (
                <Alert tone="warning" compact className="mb-3">
                    {warning}
                </Alert>
            )}
            <address className="not-italic">
                Fabrikant: {manufacturer.name}, {manufacturer.address},{' '}
                <a href={`mailto:${manufacturer.email}`} className="text-primary hover:underline">
                    {manufacturer.email}
                </a>
            </address>
        </section>
    );
}
