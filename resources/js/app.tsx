import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType, ReactNode } from 'react';

import AppLayout from '@/components/Layout/AppLayout';

import '../css/app.css';

import type { SharedProps } from './types';

type PageModule = {
    default: ComponentType & { layout?: (page: ReactNode) => ReactNode };
};

// One chunk per page. The component showcase is left out of production builds.
const pages = {
    ...import.meta.glob<PageModule>(['./pages/**/*.{jsx,tsx}', '!./pages/dev/**']),
    ...(import.meta.env.DEV ? import.meta.glob<PageModule>('./pages/dev/*.tsx') : {}),
};

createInertiaApp({
    // The server describes most pages itself (App\Support\Seo); its titles already end with the shop name.
    serverHead: true,
    title: (title, page) => {
        // Error pages can render before the shared props exist.
        const name = (page.props as unknown as Partial<SharedProps>).shop?.name;

        return !title || !name || title.endsWith(name) ? title : `${title} – ${name}`;
    },
    resolve: async (name) => {
        const load = pages[`./pages/${name}.tsx`] ?? pages[`./pages/${name}.jsx`];
        if (!load) {
            throw new Error(`Inertia page not found: ${name}`);
        }
        const page = await load();
        page.default.layout ??= (children: ReactNode) => <AppLayout>{children}</AppLayout>;
        return page.default;
    },
});
