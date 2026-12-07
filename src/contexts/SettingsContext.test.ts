import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings } from './SettingsContext';

const KEY = 'hangul60:settings';

describe('settings persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns defaults when nothing is stored', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('reads a valid stored value', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        language: 'bn',
        audio: { voiceName: 'Voice A', rate: 0.8, volume: 0.5, autoPlay: true },
        notifications: { enabled: true, time: '07:30' },
      }),
    );
    expect(loadSettings()).toEqual({
      language: 'bn',
      audio: { voiceName: 'Voice A', rate: 0.8, volume: 0.5, autoPlay: true },
      notifications: { enabled: true, time: '07:30' },
    });
  });

  it('repairs corrupt values instead of crashing', () => {
    localStorage.setItem(KEY, '{not json');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    localStorage.setItem(
      KEY,
      JSON.stringify({
        language: 'fr',
        audio: { rate: 99, volume: -1 },
        notifications: { time: '99:99' },
      }),
    );
    const loaded = loadSettings();
    expect(loaded.language).toBe('en');
    expect(loaded.audio.rate).toBe(1.5);
    expect(loaded.audio.volume).toBe(0);
    expect(loaded.notifications.time).toBe('19:00');
  });
});
