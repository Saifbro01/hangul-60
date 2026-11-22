import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' lets the built app work under https://<user>.github.io/hangul-60/
// HashRouter keeps routes working on GitHub Pages without a 404 fallback.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
});
