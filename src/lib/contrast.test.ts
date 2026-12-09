import { describe, expect, it } from 'vitest';

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

describe('accessible contrast', () => {
  it('keeps core reading, muted and action colours above WCAG AA contrast', () => {
    expect(contrastRatio('#f5efe3', '#0b0b10')).toBeGreaterThanOrEqual(4.5); // body
    expect(contrastRatio('#a9a295', '#0b0b10')).toBeGreaterThanOrEqual(4.5); // muted text
    expect(contrastRatio('#8f897d', '#0b0b10')).toBeGreaterThanOrEqual(4.5); // secondary hints
    expect(contrastRatio('#191307', '#d9b878')).toBeGreaterThanOrEqual(4.5); // primary button
    expect(contrastRatio('#191307', '#f6e6bd')).toBeGreaterThanOrEqual(4.5); // gradient light end
  });

  it('recognises insufficient contrast', () => {
    expect(contrastRatio('#737373', '#777777')).toBeLessThan(4.5);
  });
});
