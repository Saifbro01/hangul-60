import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';
import { isLanguage, translate, type Language } from '../lib/i18n';

export interface AudioSettings {
  /** Preferred device voice name. Empty means the first Korean voice. */
  voiceName: string;
  /** Playback rate for normal speed, between 0.5 and 1.5. */
  rate: number;
  /** 0–1 */
  volume: number;
  /** Play audio automatically where a player appears, after the first user gesture. */
  autoPlay: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  /** 24-hour local time, e.g. "19:00". */
  time: string;
}

export interface AppSettings {
  language: Language;
  audio: AudioSettings;
  notifications: NotificationSettings;
}

const STORAGE_KEY = 'hangul60:settings';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  audio: { voiceName: '', rate: 1, volume: 1, autoPlay: false },
  notifications: { enabled: false, time: '19:00' },
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Reads settings defensively: a corrupt or partial value falls back to defaults. */
export function loadSettings(): AppSettings {
  if (typeof localStorage === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;
    const audio = (parsed.audio ?? {}) as Partial<AudioSettings>;
    const notifications = (parsed.notifications ?? {}) as Partial<NotificationSettings>;
    return {
      language: isLanguage(parsed.language) ? parsed.language : DEFAULT_SETTINGS.language,
      audio: {
        voiceName: typeof audio.voiceName === 'string' ? audio.voiceName : DEFAULT_SETTINGS.audio.voiceName,
        rate:
          typeof audio.rate === 'number' && Number.isFinite(audio.rate)
            ? clamp(audio.rate, 0.5, 1.5)
            : DEFAULT_SETTINGS.audio.rate,
        volume:
          typeof audio.volume === 'number' && Number.isFinite(audio.volume)
            ? clamp(audio.volume, 0, 1)
            : DEFAULT_SETTINGS.audio.volume,
        autoPlay: audio.autoPlay === true,
      },
      notifications: {
        enabled: notifications.enabled === true,
        time: typeof notifications.time === 'string' && TIME_RE.test(notifications.time)
          ? notifications.time
          : DEFAULT_SETTINGS.notifications.time,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: AppSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

interface SettingsValue {
  settings: AppSettings;
  setLanguage: (language: Language) => void;
  setAudio: (patch: Partial<AudioSettings>) => void;
  setNotifications: (patch: Partial<NotificationSettings>) => void;
  /** Translate an English source string for the current interface language. */
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user, configured } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Persist locally and keep <html lang> accurate for screen readers.
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.lang = settings.language === 'bn' ? 'bn' : 'en';
  }, [settings]);

  // Keep the interface language in step when another tab changes it.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setSettings(loadSettings());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Language also lives in profiles.preferred_language when signed in.
  // Local storage stays the source of truth here, because older accounts carry
  // the schema default ('bn') even though the app was always shown in English.
  const setLanguage = useCallback(
    (language: Language) => {
      setSettings((prev) => (prev.language === language ? prev : { ...prev, language }));
      if (configured && supabase && user) {
        void supabase.from('profiles').update({ preferred_language: language }).eq('id', user.id);
      }
    },
    [configured, user],
  );

  const setAudio = useCallback((patch: Partial<AudioSettings>) => {
    setSettings((prev) => ({ ...prev, audio: { ...prev.audio, ...patch } }));
  }, []);

  const setNotifications = useCallback((patch: Partial<NotificationSettings>) => {
    setSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...patch },
    }));
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(settings.language, key, vars),
    [settings.language],
  );

  const value = useMemo<SettingsValue>(
    () => ({ settings, setLanguage, setAudio, setNotifications, t }),
    [settings, setLanguage, setAudio, setNotifications, t],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
