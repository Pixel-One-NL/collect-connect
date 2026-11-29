import type { Product } from '@/types';

export type HomeStats = { pieces: number; categories: number; colors: number; lowest_price: number };
export type HomeColor = { id: number; name: string; hex: string; is_transparent: boolean };
export type HomeFaq = { id: number; question: string; answer: string; category: string | null };
export type HomeTheme = { id: number; name: string; parent_id: number | null };
export type HomeCategory = { id: number; name: string; url: string };

export type HomeProps = {
    trendingProducts: { data: Product[] } | Product[];
    popularCategories: HomeCategory[];
    stats: HomeStats;
    colors: HomeColor[];
    faqs: HomeFaq[];
    minifigThemes: HomeTheme[];
};
