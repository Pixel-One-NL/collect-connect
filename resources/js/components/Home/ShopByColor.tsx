import Container from '@/components/Container';
import ColorTile, { type ColorTileData } from '@/components/Shop/ColorTile';
import SectionHeading from '@/components/UI/SectionHeading';
import colorRoutes from '@/routes/colors';

/** One brick in every popular colour, linking to the parts in that colour. */
export default function ShopByColor({ colors }: { colors: ColorTileData[] }) {
    if (colors.length === 0) {
        return null;
    }

    return (
        <section id="shop-op-kleur" aria-labelledby="shop-by-color-title" className="scroll-mt-28 py-12 lg:pt-16 lg:pb-32">
            <Container>
                <SectionHeading id="shop-by-color-title" title="Shop op kleur" lead="Alle onderdelen in één kleur bij elkaar, ideaal voor je eigen ontwerp." href={colorRoutes.index.url()} linkLabel="Alle kleuren" />
                <ul className="compartments grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                    {colors.map((color) => (
                        <ColorTile key={color.id} color={color} />
                    ))}
                </ul>
            </Container>
        </section>
    );
}
