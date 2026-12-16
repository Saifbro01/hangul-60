/**
 * Theme Customizer — colour-only theming on top of the existing design system.
 *
 * No layout / component / animation / typography changes. We only re-point a small
 * set of semantic CSS custom properties that the app's existing Tailwind tokens
 * (`--color-*`) and `.glass` surfaces already read from, so every route inherits
 * the active theme. Nothing about learning progress is touched.
 */

export const THEME_STORAGE_KEY = 'hangul60:theme';

export type ThemeId =
  | 'midnight-purple'
  | 'cyber-blue'
  | 'champagne-gold'
  | 'emerald-night'
  | 'rose-neon'
  | 'midnight-aurora'
  | 'ivory-daylight'
  | 'seoul-sunset'
  | 'royal-hanbok'
  | 'galaxy-seoul';

export interface ThemeTokens {
  /** page background */
  background: string;
  /** card / glass surface base */
  surface: string;
  /** primary accent */
  accent: string;
  /** secondary accent */
  accentSecondary: string;
  /** primary text */
  text: string;
  /** muted/secondary text */
  muted: string;
  /** borders / hairlines */
  border: string;
  /** gradient/glow colour A */
  gradientStart: string;
  /** gradient/glow colour B */
  gradientEnd: string;
  /** glow colour */
  glow: string;
  success: string;
  warning: string;
  error: string;
}

export interface ThemePreset extends ThemeTokens {
  id: ThemeId;
  name: string;
  description: string;
  /** small swatch list for the preset card */
  swatches: string[];
}

export interface CustomTheme {
  accent: string;
  accentSecondary: string;
  background: string;
  surface: string;
  text: string;
}

export interface ThemeState {
  preset: ThemeId;
  custom: CustomTheme | null;
}

export const DEFAULT_THEME_ID: ThemeId = 'champagne-gold';

/** Original app defaults captured before any theme override (Reset to Default restores these). */
export const BASE_DEFAULTS: ThemeTokens = {
  background: '#07070a',
  surface: '#111218',
  accent: '#d9b878',
  accentSecondary: '#83b7a3',
  text: '#f5efe3',
  muted: '#9c9385',
  border: 'rgba(233, 206, 160, 0.13)',
  gradientStart: '#f6e8c8',
  gradientEnd: '#b98f52',
  glow: 'rgba(217, 184, 120, 0.38)',
  success: '#83b7a3',
  warning: '#e3b86a',
  error: '#d98a8a',
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'midnight-purple',
    name: 'Midnight Purple',
    description: 'Black · Electric Purple · Lavender',
    swatches: ['#07070a', '#1a1030', '#a855f7', '#c4b5fd'],
    background: '#08060f',
    surface: '#15102a',
    accent: '#a855f7',
    accentSecondary: '#c4b5fd',
    text: '#f5f3ff',
    muted: '#a99fc4',
    border: 'rgba(168, 85, 247, 0.22)',
    gradientStart: '#c4b5fd',
    gradientEnd: '#7c3aed',
    glow: 'rgba(168, 85, 247, 0.45)',
    success: '#4ade80',
    warning: '#fbbf24',
    error: '#f87171',
  },
  {
    id: 'cyber-blue',
    name: 'Cyber Blue',
    description: 'Deep Navy · Electric Blue · Cyan',
    swatches: ['#050a16', '#0b1326', '#3b82f6', '#22d3ee'],
    background: '#050912',
    surface: '#0d1830',
    accent: '#3b82f6',
    accentSecondary: '#22d3ee',
    text: '#e6f1ff',
    muted: '#8fa6c4',
    border: 'rgba(59, 130, 246, 0.22)',
    gradientStart: '#93c5fd',
    gradientEnd: '#0ea5e9',
    glow: 'rgba(59, 130, 246, 0.45)',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
  },
  {
    id: 'champagne-gold',
    name: 'Champagne Gold',
    description: 'Obsidian · Champagne Gold · Cream',
    swatches: ['#07070a', '#111218', '#d9b878', '#f5efe3'],
    background: '#07070a',
    surface: '#111218',
    accent: '#d9b878',
    accentSecondary: '#83b7a3',
    text: '#f5efe3',
    muted: '#9c9385',
    border: 'rgba(233, 206, 160, 0.13)',
    gradientStart: '#f6e8c8',
    gradientEnd: '#b98f52',
    glow: 'rgba(217, 184, 120, 0.38)',
    success: '#83b7a3',
    warning: '#e3b86a',
    error: '#d98a8a',
  },
  {
    id: 'emerald-night',
    name: 'Emerald Night',
    description: 'Deep Black · Emerald · Mint',
    swatches: ['#050807', '#0c1713', '#10b981', '#a7f3d0'],
    background: '#050807',
    surface: '#0c1713',
    accent: '#10b981',
    accentSecondary: '#a7f3d0',
    text: '#ecfdf5',
    muted: '#7fa895',
    border: 'rgba(16, 185, 129, 0.22)',
    gradientStart: '#a7f3d0',
    gradientEnd: '#059669',
    glow: 'rgba(16, 185, 129, 0.45)',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
  },
  {
    id: 'rose-neon',
    name: 'Rose Neon',
    description: 'Dark · Rose Pink · Soft Pink',
    swatches: ['#0d070b', '#1a0f16', '#f43f5e', '#fbcfe8'],
    background: '#0d070b',
    surface: '#1a0f16',
    accent: '#f43f5e',
    accentSecondary: '#fbcfe8',
    text: '#fff1f4',
    muted: '#c4a3ad',
    border: 'rgba(244, 63, 94, 0.22)',
    gradientStart: '#fbcfe8',
    gradientEnd: '#e11d48',
    glow: 'rgba(244, 63, 94, 0.45)',
    success: '#4ade80',
    warning: '#fbbf24',
    error: '#fb7185',
  },
  {
    id: 'midnight-aurora',
    name: 'Midnight Aurora',
    description: 'Dark Obsidian · Purple · Blue · Teal',
    swatches: ['#06070d', '#101425', '#8b5cf6', '#22d3ee'],
    background: '#06070d',
    surface: '#101425',
    accent: '#8b5cf6',
    accentSecondary: '#22d3ee',
    text: '#f3f4ff',
    muted: '#9aa3c4',
    border: 'rgba(139, 92, 246, 0.22)',
    gradientStart: '#a78bfa',
    gradientEnd: '#22d3ee',
    glow: 'rgba(139, 92, 246, 0.42)',
    success: '#2dd4bf',
    warning: '#fbbf24',
    error: '#f87171',
  },
  {
    id: 'ivory-daylight',
    name: 'Ivory Daylight',
    description: 'Ivory · Deep Gold · Celadon',
    swatches: ['#faf6ee', '#ffffff', '#8a5a12', '#1f6f57'],
    background: '#faf6ee',
    surface: '#ffffff',
    accent: '#8a5a12',
    accentSecondary: '#1f6f57',
    text: '#221c12',
    muted: '#5d5546',
    border: 'rgba(122, 90, 40, 0.24)',
    gradientStart: '#e9c979',
    gradientEnd: '#b98f52',
    glow: 'rgba(185, 143, 82, 0.35)',
    success: '#1f7a4d',
    warning: '#9a6206',
    error: '#b3261e',
  },
  // XP Rewards Shop themes — unlocked by lifetime XP (see lib/rewards.ts).
  {
    id: 'seoul-sunset',
    name: 'Seoul Sunset',
    description: 'Dusk · Coral · Amber',
    swatches: ['#160b10', '#2a1420', '#fb7185', '#fbbf24'],
    background: '#160b10',
    surface: '#2a1420',
    accent: '#fb7185',
    accentSecondary: '#fbbf24',
    text: '#fff5f0',
    muted: '#c9a3a8',
    border: 'rgba(251, 113, 133, 0.24)',
    gradientStart: '#fda4af',
    gradientEnd: '#f59e0b',
    glow: 'rgba(251, 113, 133, 0.45)',
    success: '#4ade80',
    warning: '#fbbf24',
    error: '#f87171',
  },
  {
    id: 'royal-hanbok',
    name: 'Royal Hanbok',
    description: 'Palace Red · Gold · Cream',
    swatches: ['#170608', '#2b0d12', '#e11d48', '#d9b878'],
    background: '#170608',
    surface: '#2b0d12',
    accent: '#f43f5e',
    accentSecondary: '#d9b878',
    text: '#fff7ed',
    muted: '#c4a49a',
    border: 'rgba(217, 184, 120, 0.28)',
    gradientStart: '#fda4af',
    gradientEnd: '#b45309',
    glow: 'rgba(225, 29, 72, 0.45)',
    success: '#4ade80',
    warning: '#fbbf24',
    error: '#fb7185',
  },
  {
    id: 'galaxy-seoul',
    name: 'Galaxy Seoul',
    description: 'Night Sky · Violet · Starlight',
    swatches: ['#050510', '#10102a', '#a78bfa', '#67e8f9'],
    background: '#050510',
    surface: '#10102a',
    accent: '#a78bfa',
    accentSecondary: '#67e8f9',
    text: '#f5f3ff',
    muted: '#9d9bc4',
    border: 'rgba(167, 139, 250, 0.26)',
    gradientStart: '#c4b5fd',
    gradientEnd: '#06b6d4',
    glow: 'rgba(167, 139, 250, 0.5)',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
  },
];

export function getPreset(id: ThemeId): ThemePreset {
  return THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS.find((p) => p.id === DEFAULT_THEME_ID)!;
}

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === 'string' && THEME_PRESETS.some((p) => p.id === v);
}

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
export function isHexColor(v: unknown): v is string {
  return typeof v === 'string' && HEX_RE.test(v.trim());
}
export function normalizeHex(v: string): string {
  let s = v.trim();
  if (!s.startsWith('#')) s = '#' + s;
  if (s.length === 4) s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  return s.slice(0, 7).toLowerCase();
}

export const DEFAULT_CUSTOM: CustomTheme = {
  accent: BASE_DEFAULTS.accent,
  accentSecondary: BASE_DEFAULTS.accentSecondary,
  background: BASE_DEFAULTS.background,
  surface: BASE_DEFAULTS.surface,
  text: BASE_DEFAULTS.text,
};

/** effective tokens = preset, with custom overrides applied for the 5 user-controlled fields. */
export function effectiveTokens(state: ThemeState): ThemeTokens {
  const base = getPreset(state.preset);
  if (!state.custom) return base;
  return {
    ...base,
    accent: state.custom.accent,
    accentSecondary: state.custom.accentSecondary,
    background: state.custom.background,
    surface: state.custom.surface,
    text: state.custom.text,
  };
}

/** WCAG relative luminance + contrast ratio for accessible contrast checks. */
export function hexToRgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex).slice(1);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** True when the theme background is light; drives the `data-theme-mode` override layer in CSS. */
export function isLightTheme(tokens: ThemeTokens): boolean {
  return luminance(tokens.background) > 0.5;
}

/** Apply theme tokens to documentElement as CSS custom properties (non-destructive; only `--th-*` + re-pointed `--color-*`). */
export function applyTheme(tokens: ThemeTokens): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.themeMode = isLightTheme(tokens) ? 'light' : 'dark';
  const set = (k: string, v: string) => root.style.setProperty(k, v);

  // semantic tokens
  set('--th-bg', tokens.background);
  set('--th-surface', tokens.surface);
  set('--th-accent', tokens.accent);
  set('--th-accent-2', tokens.accentSecondary);
  set('--th-text', tokens.text);
  set('--th-muted', tokens.muted);
  set('--th-border', tokens.border);
  set('--th-grad-1', tokens.gradientStart);
  set('--th-grad-2', tokens.gradientEnd);
  set('--th-glow', tokens.glow);
  set('--th-success', tokens.success);
  set('--th-warning', tokens.warning);
  set('--th-error', tokens.error);

  // re-point existing app tokens (Tailwind `--color-*`) — preserve names/utilities
  set('--color-ink', tokens.background);
  set('--color-navy', tokens.background);
  set('--color-charcoal', tokens.surface);
  set('--color-accent', tokens.accent);
  set('--color-electric', tokens.accentSecondary);
  set('--color-gold', tokens.accent);
  set('--color-ivory', tokens.text);
  set('--color-jade', tokens.accentSecondary);
  set('--color-success', tokens.success);
  set('--color-accent-2', tokens.accentSecondary);

  // re-point cool scales so `text-slate-*`, `border-*`, `text-violet-*`, `text-blue-*`, `text-emerald-*`, `bg-emerald-*`, etc. follow theme
  set('--color-slate-50', tokens.text);
  set('--color-slate-100', tokens.text);
  set('--color-slate-200', tokens.text);
  set('--color-slate-300', tokens.text);
  set('--color-slate-400', tokens.muted);
  set('--color-slate-500', tokens.muted);
  set('--color-slate-600', tokens.muted);
  set('--color-slate-700', tokens.border);
  set('--color-slate-800', tokens.surface);
  set('--color-slate-900', tokens.surface);
  set('--color-slate-950', tokens.background);
  set('--color-emerald-300', tokens.accentSecondary);
  set('--color-emerald-400', tokens.accentSecondary);
  set('--color-emerald-500', tokens.success);
  set('--color-violet-300', tokens.accentSecondary);
  set('--color-violet-400', tokens.accent);
  set('--color-violet-500', tokens.accent);
  set('--color-blue-400', tokens.accentSecondary);
  set('--color-blue-500', tokens.accent);

  // global page colours
  document.body.style.backgroundColor = tokens.background;
  document.body.style.color = tokens.text;
}

export function clearTheme(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const props = Array.from(root.style).filter((p) => p.startsWith('--th-') || p.startsWith('--color-'));
  for (const p of props) root.style.removeProperty(p);
  delete root.dataset.themeMode;
  document.body.style.backgroundColor = '';
  document.body.style.color = '';
}

export function loadTheme(): ThemeState {
  const fallback: ThemeState = { preset: DEFAULT_THEME_ID, custom: null };
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(THEME_STORAGE_KEY) : null;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ThemeState>;
    const preset = isThemeId(parsed.preset) ? parsed.preset : DEFAULT_THEME_ID;
    const c = parsed.custom;
    const custom =
      c && isHexColor(c.accent) && isHexColor(c.accentSecondary) && isHexColor(c.background) && isHexColor(c.surface) && isHexColor(c.text)
        ? {
            accent: normalizeHex(c.accent),
            accentSecondary: normalizeHex(c.accentSecondary),
            background: normalizeHex(c.background),
            surface: normalizeHex(c.surface),
            text: normalizeHex(c.text),
          }
        : null;
    return { preset, custom };
  } catch {
    return fallback;
  }
}

export function saveTheme(state: ThemeState): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage blocked (private mode) — theme still applies for this session */
  }
}
