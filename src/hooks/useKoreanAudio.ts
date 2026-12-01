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

export function useKoreanAudio() {
  // Playback works with a device voice or with the online fallback, so "supported" means any audio path.
  const supported = audioSupported();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState('');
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

  const voice = useMemo(
    () => voices.find((v) => v.name === voiceName) ?? voices[0] ?? null,
    [voices, voiceName],
  );

  const speak = useCallback(
    (text: string) => {
      setError(null);
      setPaused(false);
      speakKorean(text, {
        rate: SPEED[mode],
        voice,
        onStart: () => setSpeaking(true),
        onEnd: () => {
          setSpeaking(false);
          setPaused(false);
        },
        onError: (msg) => setError(msg),
      });
    },
    [mode, voice],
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
