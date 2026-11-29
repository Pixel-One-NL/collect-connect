import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType, ReactNode } from 'react';

import AppLayout from '@/components/Layout/AppLayout';

import '../css/app.css';

type PageModule = {
    default: ComponentType & { layout?: (page: ReactNode) => ReactNode };
};

const pages = import.meta.glob<PageModule>('./pages/**/*.{jsx,tsx}', { eager: true });

createInertiaApp({
    resolve: (name) => {
        const page = pages[`./pages/${name}.tsx`] ?? pages[`./pages/${name}.jsx`];

        if (!page) {
            throw new Error(`Inertia page not found: ${name}`);
        }

        page.default.layout ??= (children: ReactNode) => <AppLayout>{children}</AppLayout>;

        return page;
    },
});
