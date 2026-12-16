import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import ogImagePngB64 from '../../assets/og-image.png.b64?raw';
import ogImageSvgUrl from '../../public/og-image.svg?url';

// Guards the landing page's social/search meta: when the site link is pasted
// into Facebook/WhatsApp, the preview must carry the Bangla tagline and the
// branded 1200x630 image (docs/PROMOTION.md relies on this).
function meta(attr: 'name' | 'property', key: string): string | null {
  const match = html.match(
    new RegExp(`<meta ${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" content="([^"]*)"`),
  );
  return match ? match[1] : null;
}

describe('landing meta tags', () => {
  it('has a bilingual Bangla + English description', () => {
    const description = meta('name', 'description') ?? '';
    expect(description).toContain('৬০ দিনে কোরিয়ান');
    expect(description).toContain('60-day Korean course');
  });

  it('has complete Open Graph tags with the branded absolute image', () => {
    expect(meta('property', 'og:type')).toBe('website');
    expect(meta('property', 'og:site_name')).toBe('HANGUL 60');
    expect(meta('property', 'og:title')).toContain('৬০ দিনে কোরিয়ান শিখুন');
    expect(meta('property', 'og:description')).toContain('বাংলা');
    expect(meta('property', 'og:url')).toBe('https://hangul60.pages.dev/');
    expect(meta('property', 'og:image')).toBe('https://hangul60.pages.dev/og-image.png');
    expect(meta('property', 'og:image:width')).toBe('1200');
    expect(meta('property', 'og:image:height')).toBe('630');
    expect(meta('property', 'og:image:alt')).toBeTruthy();
    expect(meta('property', 'og:locale')).toBe('bn_BD');
  });

  it('has a large-image Twitter card mirroring OG', () => {
    expect(meta('name', 'twitter:card')).toBe('summary_large_image');
    expect(meta('name', 'twitter:title')).toBe(meta('property', 'og:title'));
    expect(meta('name', 'twitter:image')).toBe('https://hangul60.pages.dev/og-image.png');
    expect(meta('name', 'twitter:image:alt')).toBeTruthy();
  });

  it('ships the referenced OG image as a decodable 1200x630 PNG', () => {
    // assets/og-image.png.b64 is decoded into dist/og-image.png at build
    // time by the ogImage plugin in vite.config.ts.
    const binary = atob(ogImagePngB64.replace(/\s/g, ''));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    // PNG signature
    expect([...bytes.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    // IHDR width/height (big-endian at bytes 16..24)
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(16)).toBe(1200);
    expect(view.getUint32(20)).toBe(630);
    // Editable SVG artwork ships alongside in public/.
    expect(ogImageSvgUrl.length).toBeGreaterThan(0);
  });
});
