import type { ColorTileData } from '@/components/Shop/ColorTile';
import type { Product } from '@/types';

export type HomeFaq = { id: number; question: string; answer: string; category: string | null };
export type HomeTheme = { id: number; name: string; parent_id: number | null };
export type HomeCategory = { id: number; name: string; url: string };

export type HomeProps = {
    trendingProducts: { data: Product[] } | Product[];
    popularCategories: HomeCategory[];
    colors: ColorTileData[];
    faqs: HomeFaq[];
    minifigThemes: HomeTheme[];
};
