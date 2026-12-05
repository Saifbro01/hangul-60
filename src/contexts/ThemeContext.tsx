import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  applyTheme,
  clearTheme,
  DEFAULT_THEME_ID,
  effectiveTokens,
  getPreset,
  loadTheme,
  normalizeHex,
  saveTheme,
  THEME_PRESETS,
  type CustomTheme,
  type ThemeId,
  type ThemeState,
  type ThemeTokens,
} from '../lib/theme';

interface ThemeContextValue {
  preset: ThemeId;
  custom: CustomTheme | null;
  tokens: ThemeTokens;
  presets: typeof THEME_PRESETS;
  isDefault: boolean;
  /** select a ready-made preset (clears custom overrides) */
  setPreset: (id: ThemeId) => void;
  /** update one of the 5 user-controlled custom colours (implies custom mode) */
  setCustom: (field: keyof CustomTheme, value: string) => void;
  /** reset custom overrides back to current preset */
  clearCustom: () => void;
  /** reset everything to app default + clear persisted theme */
  resetToDefault: () => void;
  /** apply current selection */
  apply: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function paint(state: ThemeState): void {
  applyTheme(effectiveTokens(state));
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ThemeState>(() => {
    const s = loadTheme();
    paint(s); // apply before first paint where possible
    return s;
  });

  // (re)apply on every change
  useEffect(() => {
    paint(state);
  }, [state]);

  const commit = useCallback((next: ThemeState) => {
    setState(next);
    saveTheme(next);
  }, []);

  const setPreset = useCallback(
    (id: ThemeId) => commit({ preset: id, custom: null }),
    [commit],
  );

  const setCustom = useCallback(
    (field: keyof CustomTheme, value: string) => {
      setState((prev) => {
        const base = prev.custom ?? {
          accent: getPreset(prev.preset).accent,
          accentSecondary: getPreset(prev.preset).accentSecondary,
          background: getPreset(prev.preset).background,
          surface: getPreset(prev.preset).surface,
          text: getPreset(prev.preset).text,
        };
        const nextCustom: CustomTheme = { ...base, [field]: normalizeHex(value) };
        const next: ThemeState = { preset: prev.preset, custom: nextCustom };
        saveTheme(next);
        return next;
      });
    },
    [],
  );

  const clearCustom = useCallback(() => {
    setState((prev) => {
      const next: ThemeState = { preset: prev.preset, custom: null };
      saveTheme(next);
      return next;
    });
  }, []);

  const resetToDefault = useCallback(() => {
    try {
      localStorage.removeItem('hangul60:theme');
    } catch {
      /* ignore */
    }
    clearTheme();
    const next: ThemeState = { preset: DEFAULT_THEME_ID, custom: null };
    setState(next);
    paint(next);
    saveTheme(next);
  }, []);

  const apply = useCallback(() => paint(state), [state]);

  const value = useMemo<ThemeContextValue>(() => {
    const tokens = effectiveTokens(state);
    return {
      preset: state.preset,
      custom: state.custom,
      tokens,
      presets: THEME_PRESETS,
      isDefault: state.preset === DEFAULT_THEME_ID && !state.custom,
      setPreset,
      setCustom,
      clearCustom,
      resetToDefault,
      apply,
    };
  }, [state, setPreset, setCustom, clearCustom, resetToDefault, apply]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
