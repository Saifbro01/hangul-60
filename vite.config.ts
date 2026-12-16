import { readFileSync } from 'node:fs';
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

/**
 * Emits og-image.png (the 1200x630 social preview image referenced by
 * index.html) from its base64 source in assets/. The PNG is kept as text in
 * the repo so it can travel through text-only tooling; public/og-image.svg
 * is the editable artwork. Also served in dev at /og-image.png.
 */
function ogImage(): Plugin {
  const png = () =>
    Buffer.from(readFileSync(new URL('./assets/og-image.png.b64', import.meta.url), 'utf8'), 'base64');
  return {
    name: 'hangul60-og-image',
    configureServer(server) {
      server.middlewares.use('/og-image.png', (_req, res) => {
        res.setHeader('Content-Type', 'image/png');
        res.end(png());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'og-image.png', source: png() });
    },
  };
}

// base './' lets the built app work under https://<user>.github.io/hangul-60/
// HashRouter keeps routes working on GitHub Pages without a 404 fallback.
export default defineConfig({
  plugins: [react(), tailwindcss(), precacheManifest(), ogImage()],
  base: './',
});
