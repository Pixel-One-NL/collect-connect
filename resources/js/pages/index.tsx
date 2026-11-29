import { Head } from '@inertiajs/react';

import BasicParts from '@/components/Home/BasicParts';
import FaqSection from '@/components/Home/FaqSection';
import Hero from '@/components/Home/Hero';
import NewsletterSection from '@/components/Home/NewsletterForm';
import Promos from '@/components/Home/Promos';
import SearchRoutes from '@/components/Home/SearchRoutes';
import SeoSection from '@/components/Home/SeoSection';
import SetCompleteBand from '@/components/Home/SetCompleteBand';
import ShopByColor from '@/components/Home/ShopByColor';
import type { HomeProps } from '@/components/Home/types';
import UspBand from '@/components/Home/UspBand';

export default function Home({ trendingProducts, popularCategories, stats, colors, faqs, minifigThemes }: HomeProps) {
    const products = Array.isArray(trendingProducts) ? trendingProducts : trendingProducts.data;

    return (
        <>
            <Head title="Dé plek voor al jouw LEGO® onderdelen en minifiguren" />
            <Hero stats={stats} />
            <SearchRoutes />
            <BasicParts products={products} categories={popularCategories} />
            <SetCompleteBand />
            <Promos themes={minifigThemes} />
            <ShopByColor colors={colors} />
            <UspBand />
            <FaqSection faqs={faqs} />
            <NewsletterSection />
            <SeoSection />
        </>
    );
}
