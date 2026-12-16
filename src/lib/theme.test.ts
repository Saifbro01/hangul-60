import { describe, expect, it } from 'vitest';
import { contrastRatio, getPreset, isLightTheme, isThemeId, THEME_PRESETS } from './theme';

describe('theme presets', () => {
  it('includes a light preset alongside the dark ones', () => {
    const light = THEME_PRESETS.filter((p) => isLightTheme(p));
    expect(light.map((p) => p.id)).toEqual(['ivory-daylight']);
    expect(isThemeId('ivory-daylight')).toBe(true);
  });

  it('keeps primary text at WCAG AA contrast on every preset background', () => {
    for (const preset of THEME_PRESETS) {
      expect(contrastRatio(preset.text, preset.background), preset.id).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps the light theme muted, accent and status colours at AA on background and surface', () => {
    const light = getPreset('ivory-daylight');
    for (const colour of [light.muted, light.accent, light.accentSecondary, light.success, light.warning, light.error]) {
      expect(contrastRatio(colour, light.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(colour, light.surface)).toBeGreaterThanOrEqual(4.5);
    }
    // Text placed on the accent (e.g. preview chips) uses the background colour.
    expect(contrastRatio(light.background, light.accent)).toBeGreaterThanOrEqual(4.5);
  });
});
