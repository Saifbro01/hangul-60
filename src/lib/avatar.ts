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

export type AvatarGroupId = 'boys' | 'girls' | 'animals' | 'symbols';

export interface AvatarPreset {
  id: string;
  label: string;
  glyph: string;
  from: string;
  to: string;
  group: AvatarGroupId;
}

export const AVATAR_GROUPS: ReadonlyArray<{ id: AvatarGroupId; label: string }> = [
  { id: 'boys', label: 'Boys' },
  { id: 'girls', label: 'Girls' },
  { id: 'animals', label: 'Animals' },
  { id: 'symbols', label: 'Symbols' },
];

/** Coordinated pre-designed avatars, grouped. Emoji glyphs keep the bundle tiny and sharp. */
export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  // Boys
  { id: 'boy', label: 'Boy', glyph: '👦', from: '#8ec5f0', to: '#3d6fa8', group: 'boys' },
  { id: 'young-man', label: 'Man', glyph: '👨', from: '#a9b7e8', to: '#4b568f', group: 'boys' },
  { id: 'boy-student', label: 'Student', glyph: '👨‍🎓', from: '#8fd0d8', to: '#2f7280', group: 'boys' },
  { id: 'boy-coder', label: 'Coder', glyph: '👨‍💻', from: '#9fc9b7', to: '#3a6b57', group: 'boys' },
  { id: 'prince', label: 'Prince', glyph: '🤴', from: '#f2cf8d', to: '#9b6b22', group: 'boys' },
  // Girls
  { id: 'girl', label: 'Girl', glyph: '👧', from: '#f6b8cf', to: '#b34d78', group: 'girls' },
  { id: 'young-woman', label: 'Woman', glyph: '👩', from: '#e8b7d8', to: '#8d4f7c', group: 'girls' },
  { id: 'girl-student', label: 'Student', glyph: '👩‍🎓', from: '#c3b5ef', to: '#5d4a9c', group: 'girls' },
  { id: 'girl-coder', label: 'Coder', glyph: '👩‍💻', from: '#9ccbd9', to: '#356a7c', group: 'girls' },
  { id: 'princess', label: 'Princess', glyph: '👸', from: '#f5c6a5', to: '#a35f37', group: 'girls' },
  // Animals
  { id: 'tiger', label: 'Tiger', glyph: '🐯', from: '#f4bd55', to: '#a95f14', group: 'animals' },
  { id: 'rabbit', label: 'Rabbit', glyph: '🐰', from: '#f6b9d2', to: '#b64f7b', group: 'animals' },
  { id: 'bear', label: 'Bear', glyph: '🐻', from: '#cf9a6b', to: '#744627', group: 'animals' },
  { id: 'fox', label: 'Fox', glyph: '🦊', from: '#ffa45c', to: '#bd4a15', group: 'animals' },
  { id: 'cat', label: 'Cat', glyph: '🐱', from: '#a9c0dc', to: '#475d79', group: 'animals' },
  { id: 'panda', label: 'Panda', glyph: '🐼', from: '#d7dde5', to: '#65707f', group: 'animals' },
  { id: 'owl', label: 'Owl', glyph: '🦉', from: '#bdaaee', to: '#55428c', group: 'animals' },
  { id: 'whale', label: 'Whale', glyph: '🐳', from: '#7cc9ec', to: '#27649e', group: 'animals' },
  // Symbols
  { id: 'blossom', label: 'Blossom', glyph: '🌸', from: '#f7cadb', to: '#bc5f84', group: 'symbols' },
  { id: 'moon', label: 'Moon', glyph: '🌙', from: '#f2dda4', to: '#81622a', group: 'symbols' },
  { id: 'mountain', label: 'Mountain', glyph: '⛰️', from: '#98d8bd', to: '#36735d', group: 'symbols' },
  { id: 'hangul', label: 'Hangul', glyph: 'ㅎ', from: '#f6e8c8', to: '#b98f52', group: 'symbols' },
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
