import { useSyncExternalStore } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  GUEST_AVATAR_EVENT,
  avatarHue,
  avatarInitials,
  parseAvatarValue,
  presetById,
  readGuestAvatar,
  saveGuestAvatar,
  serializeAvatar,
} from '../lib/avatar';

function subscribeGuestAvatar(onChange: () => void): () => void {
  window.addEventListener(GUEST_AVATAR_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(GUEST_AVATAR_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/**
 * Resolves the avatar for the current viewer.
 * Signed-in users read/write `profiles.avatar_url`; guests use localStorage.
 */
export function useAvatar(name: string) {
  const { user, configured, avatarUrl, updateAvatar } = useAuth();
  const guestAvatarId = useSyncExternalStore(subscribeGuestAvatar, readGuestAvatar, () => null);

  const signedIn = configured && !!user;
  const selectedId = signedIn ? parseAvatarValue(avatarUrl) : guestAvatarId;
  const preset = presetById(selectedId);

  const choose = async (id: string | null): Promise<string | null> => {
    const value = serializeAvatar(id);
    if (signedIn) return updateAvatar(value);
    const stored = saveGuestAvatar(value ? parseAvatarValue(value) : null);
    return stored ? null : 'Your browser storage is full. Remove some data and try again.';
  };

  return {
    preset,
    selectedId,
    choose,
    signedIn,
    initials: avatarInitials(name),
    hue: avatarHue(name),
  };
}
