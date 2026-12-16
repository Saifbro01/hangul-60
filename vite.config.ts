import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Emits precache-manifest.json listing every hashed JS/CSS chunk, so the
 * service worker can precache the whole app — including lazy lesson pages —
 * at install time and lessons work offline after the first visit.
 */
function precacheManifest(): Plugin {
  return {
    name: 'hangul60-precache-manifest',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((file) => file.startsWith('assets/') && /\.(?:js|css)$/.test(file))
        .sort();
      this.emitFile({
        type: 'asset',
        fileName: 'precache-manifest.json',
        source: JSON.stringify({ files }),
      });
    },
  };
}

// base './' lets the built app work under https://<user>.github.io/hangul-60/
// HashRouter keeps routes working on GitHub Pages without a 404 fallback.
export default defineConfig({
  plugins: [react(), tailwindcss(), precacheManifest()],
  base: './',
});
