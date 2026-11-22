// Korean Text-to-Speech engine (Web Speech API speechSynthesis).
// Works on most desktop browsers and Android Chrome. iOS Safari support depends on the
// installed voices, so the UI always shows the status (voice found / not found).

export const KOREAN_LANG = 'ko-KR';

export const SPEED = { normal: 1, slow: 0.6 } as const;
export type SpeedMode = keyof typeof SPEED;

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function getKoreanVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ko'));
}

export interface SpeakOptions {
  rate: number;
  voice?: SpeechSynthesisVoice | null;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export function speakKorean(text: string, opts: SpeakOptions): boolean {
  if (!ttsSupported()) {
    opts.onError?.('Text-to-speech is not supported in this browser. Try Chrome or Edge.');
    return false;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = KOREAN_LANG;
  utterance.rate = opts.rate;
  if (opts.voice) utterance.voice = opts.voice;
  utterance.onstart = () => opts.onStart?.();
  utterance.onend = () => opts.onEnd?.();
  utterance.onerror = (e) => {
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
      opts.onError?.(`Speech playback error: ${e.error}`);
    }
    opts.onEnd?.();
  };
  synth.speak(utterance);
  return true;
}

export function pauseSpeech(): void {
  if (ttsSupported()) window.speechSynthesis.pause();
}

export function resumeSpeech(): void {
  if (ttsSupported()) window.speechSynthesis.resume();
}

export function cancelSpeech(): void {
  if (ttsSupported()) window.speechSynthesis.cancel();
}
