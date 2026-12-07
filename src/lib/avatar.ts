/**
 * Profile avatar helpers.
 *
 * Only pre-designed avatars are offered (no uploads). A choice is stored as
 * `preset:<id>` in `profiles.avatar_url` for signed-in users, or in localStorage
 * for guest/local mode. No schema change is needed.
 */

export const GUEST_AVATAR_KEY = 'hangul60:avatar';
export const GUEST_AVATAR_EVENT = 'hangul60:avatar-change';
export const AVATAR_VALUE_PREFIX = 'preset:';

export interface AvatarPreset {
  id: string;
  label: string;
  glyph: string;
  from: string;
  to: string;
}

/** Coordinated pre-designed avatars. Emoji glyphs keep the bundle tiny and sharp at any size. */
export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  { id: 'tiger', label: 'Tiger', glyph: '🐯', from: '#f4bd55', to: '#a95f14' },
  { id: 'rabbit', label: 'Rabbit', glyph: '🐰', from: '#f6b9d2', to: '#b64f7b' },
  { id: 'bear', label: 'Bear', glyph: '🐻', from: '#cf9a6b', to: '#744627' },
  { id: 'fox', label: 'Fox', glyph: '🦊', from: '#ffa45c', to: '#bd4a15' },
  { id: 'cat', label: 'Cat', glyph: '🐱', from: '#a9c0dc', to: '#475d79' },
  { id: 'panda', label: 'Panda', glyph: '🐼', from: '#d7dde5', to: '#65707f' },
  { id: 'owl', label: 'Owl', glyph: '🦉', from: '#bdaaee', to: '#55428c' },
  { id: 'whale', label: 'Whale', glyph: '🐳', from: '#7cc9ec', to: '#27649e' },
  { id: 'blossom', label: 'Blossom', glyph: '🌸', from: '#f7cadb', to: '#bc5f84' },
  { id: 'moon', label: 'Moon', glyph: '🌙', from: '#f2dda4', to: '#81622a' },
  { id: 'mountain', label: 'Mountain', glyph: '⛰️', from: '#98d8bd', to: '#36735d' },
  { id: 'hangul', label: 'Hangul', glyph: 'ㅎ', from: '#f6e8c8', to: '#b98f52' },
];

const PRESETS_BY_ID = new Map(AVATAR_PRESETS.map((preset) => [preset.id, preset]));

export function presetById(id: string | null | undefined): AvatarPreset | null {
  return id ? PRESETS_BY_ID.get(id) ?? null : null;
}

/** Accepts `preset:<id>` (or a bare id from older guest values) and returns a valid id. */
export function parseAvatarValue(value: string | null | undefined): string | null {
  if (!value) return null;
  const raw = value.startsWith(AVATAR_VALUE_PREFIX) ? value.slice(AVATAR_VALUE_PREFIX.length) : value;
  return PRESETS_BY_ID.has(raw) ? raw : null;
}

/** Serializes a choice for storage, or null for the initials fallback. */
export function serializeAvatar(id: string | null): string | null {
  return id && PRESETS_BY_ID.has(id) ? `${AVATAR_VALUE_PREFIX}${id}` : null;
}

/** Returns the selected preset id for guest/local mode, if any. */
export function readGuestAvatar(): string | null {
  try {
    return parseAvatarValue(localStorage.getItem(GUEST_AVATAR_KEY));
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses to store the choice. */
export function saveGuestAvatar(id: string | null): boolean {
  const value = serializeAvatar(id);
  try {
    if (value) localStorage.setItem(GUEST_AVATAR_KEY, value);
    else localStorage.removeItem(GUEST_AVATAR_KEY);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(GUEST_AVATAR_EVENT));
  return true;
}

/** One or two letters for the initials fallback. Korean names keep the first character. */
export function avatarInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'H';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${Array.from(parts[0])[0] ?? ''}${Array.from(parts[1])[0] ?? ''}`.toUpperCase();
  }
  return (Array.from(clean)[0] ?? 'H').toUpperCase();
}

/** Stable hue derived from the display name, used for the initials fallback. */
export function avatarHue(name: string): number {
  let hash = 0;
  for (const char of name.trim() || 'Hangul 60') {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 360;
  }
  return hash;
}
