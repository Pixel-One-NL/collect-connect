import Dialog from '@/components/UI/Dialog';

/** Same destination as the QR code on the notice. */
const MORE_INFO = 'https://europa.eu/youreurope/garantie';

/**
 * The EU notice on the legal guarantee, mandatory for consumer sales since 27 September 2026.
 * The file is the official one from the European Commission and may not be changed.
 */
export default function GuaranteeNotice({ className }: { className?: string }) {
    return (
        <Dialog
            size="lg"
            title="Wettelijke garantie"
            trigger={
                <button type="button" className={className}>
                    Je wettelijke garantie: minimaal 2 jaar
                </button>
            }
            footer={
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-body font-semibold text-primary">
                    <a href="/documents/eu-wettelijke-garantie-nl.pdf" target="_blank" className="hover:underline">
                        Open als pdf
                    </a>
                    <a href={MORE_INFO} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        Meer over je garantierechten
                    </a>
                </div>
            }
        >
            <img
                src="/images/eu-wettelijke-garantie-nl.png"
                width={1654}
                height={2339}
                className="h-auto w-full"
                alt="Kennisgeving van de Europese Unie: minimaal twee jaar bescherming dankzij de wettelijke garantie voor goederen die in de Europese Unie worden verkocht. Verkopers moeten gebreken gratis repareren of het product vervangen, en in sommige gevallen (een deel van) het geld teruggeven. Neem bij een gebrek zo snel mogelijk contact op met de verkoper en laat een aankoopbewijs zien."
            />
        </Dialog>
    );
}
