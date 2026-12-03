import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Three.js hero sahnesi ayrı ve geç yüklenen bir parça (heroScene-*.js); ilk açılışı etkilemez.
  build: { chunkSizeWarningLimit: 600 },
});
