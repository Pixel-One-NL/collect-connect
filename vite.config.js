import { defineConfig, loadEnv } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react'
import inertia from '@inertiajs/vite'
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import { fileURLToPath } from 'node:url';

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const port = Number(env.VITE_PORT || 5173);

    return {
        plugins: [
            laravel({
                input: ['resources/css/app.css', 'resources/js/app.tsx'],
                refresh: true,
            }),
            // Generated Wayfinder files are committed; regenerate them on the fly while developing.
            // Production asset builds run in a Node-only image without PHP.
            command === 'serve' && wayfinder(),
            tailwindcss(),
            inertia({
                ssr: false,
            }),
            react(),
        ],
        build: {
            rolldownOptions: {
                output: {
                    codeSplitting: {
                        // Rarely changes, so browsers keep it cached between deployments.
                        groups: [{ name: 'framework', test: /node_modules\/(react|react-dom|scheduler|@inertiajs|es-toolkit|laravel-precognition)\// }],
                    },
                },
            },
        },
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./resources/js', import.meta.url)),
            },
        },
        server: {
            host: '0.0.0.0',
            // Docker publishes exactly this port, so fail instead of silently picking another.
            port,
            strictPort: true,
            hmr: {
                host: 'localhost',
                port,
            },
            watch: {
                ignored: ['**/storage/**', '**/node_modules/**'],
            },
        },
    };
});
