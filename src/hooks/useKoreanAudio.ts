import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  audioSupported,
  cancelSpeech,
  getKoreanVoices,
  pauseSpeech,
  resumeSpeech,
  speakKorean,
  SPEED,
  ttsSupported,
  type SpeedMode,
} from '../services/koreanAudio';
import { useSettings } from '../contexts/SettingsContext';

export function useKoreanAudio() {
  const { settings, setAudio } = useSettings();
  // Playback works with a device voice or with the online fallback, so "supported" means any audio path.
  const supported = audioSupported();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceNameState] = useState(settings.audio.voiceName);
  const [mode, setMode] = useState<SpeedMode>('normal');
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ttsSupported()) return;
    const load = () => setVoices(getKoreanVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Keep the player in step when the preferred voice is changed in Settings.
  useEffect(() => {
    setVoiceNameState(settings.audio.voiceName);
  }, [settings.audio.voiceName]);

  const voice = useMemo(
    () => voices.find((v) => v.name === voiceName) ?? voices[0] ?? null,
    [voices, voiceName],
  );

  // Slow mode scales the preferred speed down, so a student who chose 0.8
  // still gets a clearly slower practice pass.
  const rate = mode === 'slow'
    ? Math.max(0.5, Math.min(SPEED.slow, settings.audio.rate * 0.6))
    : settings.audio.rate;

  const speak = useCallback(
    (text: string) => {
      setError(null);
      setPaused(false);
      speakKorean(text, {
        rate,
        volume: settings.audio.volume,
        voice,
        onStart: () => setSpeaking(true),
        onEnd: () => {
          setSpeaking(false);
          setPaused(false);
        },
        onError: (msg) => setError(msg),
      });
    },
    [rate, settings.audio.volume, voice],
  );

  const setVoiceName = useCallback(
    (name: string) => {
      setVoiceNameState(name);
      setAudio({ voiceName: name });
    },
    [setAudio],
  );

  return {
    supported,
    hasKoreanVoice: voices.length > 0,
    voices,
    voice,
    setVoiceName,
    mode,
    setMode,
    speaking,
    paused,
    error,
    speak,
    pause: () => {
      pauseSpeech();
      setPaused(true);
    },
    resume: () => {
      resumeSpeech();
      setPaused(false);
    },
    cancel: () => {
      cancelSpeech();
      setSpeaking(false);
      setPaused(false);
    },
  };
}
