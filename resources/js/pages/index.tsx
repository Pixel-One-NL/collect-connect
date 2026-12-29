import BasicParts from '@/components/Home/BasicParts';
import FaqSection from '@/components/Home/FaqSection';
import Hero from '@/components/Home/Hero';
import Promos from '@/components/Home/Promos';
import SearchRoutes from '@/components/Home/SearchRoutes';
import SeoSection from '@/components/Home/SeoSection';
import SetCompleteBand from '@/components/Home/SetCompleteBand';
import ShopByColor from '@/components/Home/ShopByColor';
import type { HomeProps } from '@/components/Home/types';

export default function Home({ trendingProducts, popularCategories, colors, faqs, minifigThemes }: HomeProps) {
    const products = Array.isArray(trendingProducts) ? trendingProducts : trendingProducts.data;

    return (
        <>
            <Hero />
            <SearchRoutes />
            <BasicParts products={products} categories={popularCategories} />
            <ShopByColor colors={colors} />
            <SetCompleteBand />
            <Promos themes={minifigThemes} />
            <FaqSection faqs={faqs} />
            <SeoSection />
        </>
    );
}
