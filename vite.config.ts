import { defineConfig } from 'vite';

// Multi-page app: Vite only builds index.html by default,
// so every HTML page is listed here as its own entry point.
export default defineConfig({
    build: {
        rolldownOptions: {
            input: {
                home: 'index.html',
                settings: 'settings.html',
                game: 'game.html',
            },
        },
    },
});
