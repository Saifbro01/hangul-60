import { describe, expect, it } from 'vitest';
import { banglaKeyCount, isLanguage, translate } from './i18n';

describe('i18n', () => {
  it('keeps English as the source language', () => {
    expect(translate('en', 'Dashboard')).toBe('Dashboard');
    expect(translate('en', 'Not a real key')).toBe('Not a real key');
  });

  it('translates known Bangla keys', () => {
    expect(translate('bn', 'Dashboard')).toBe('ড্যাশবোর্ড');
    expect(translate('bn', 'Achievements')).toBe('অর্জন');
    expect(banglaKeyCount()).toBeGreaterThan(50);
  });

  it('falls back to English for untranslated strings', () => {
    expect(translate('bn', 'Some untranslated lesson title')).toBe('Some untranslated lesson title');
  });

  it('interpolates variables', () => {
    expect(translate('en', 'Hello {name}', { name: 'Saif' })).toBe('Hello Saif');
    expect(translate('en', 'Missing {value}')).toBe('Missing {value}');
  });

  it('validates language codes', () => {
    expect(isLanguage('bn')).toBe(true);
    expect(isLanguage('en')).toBe(true);
    expect(isLanguage('fr')).toBe(false);
    expect(isLanguage(null)).toBe(false);
  });
});
