// Korean text-to-speech.
// 1. If the device has a Korean voice, use the browser's speechSynthesis (works offline).
// 2. If it does not (common on Windows laptops without a Korean voice installed, where speechSynthesis
//    stays silent), play an online Korean recording through an <audio> element instead. No voice install needed.
//    Online audio needs an internet connection. The source is Google's public translate_tts endpoint,
//    which is not an official API and could change.

export const KOREAN_LANG = 'ko-KR';

export const SPEED = { normal: 1, slow: 0.6 } as const;
export type SpeedMode = keyof typeof SPEED;

const MAX_CHUNK = 180; // the online endpoint accepts short texts only

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/** True when some audio path is available (device voice or online audio). */
export function audioSupported(): boolean {
  return ttsSupported() || (typeof window !== 'undefined' && 'Audio' in window);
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

// ---- Online audio fallback ----

let online: HTMLAudioElement | null = null;
let onlineQueue: string[] = [];
let onlineOpts: SpeakOptions | null = null;

/** Splits text into short pieces at sentence ends, so each piece fits the online endpoint. */
export function splitForTts(text: string, max = MAX_CHUNK): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const out: string[] = [];
  let cur = '';
  for (const s of clean.split(/(?<=[.!?])\s+/)) {
    if (s.length > max) {
      if (cur) {
        out.push(cur);
        cur = '';
      }
      for (let i = 0; i < s.length; i += max) out.push(s.slice(i, i + max));
      continue;
    }
    const joined = cur ? `${cur} ${s}` : s;
    if (joined.length > max) {
      out.push(cur);
      cur = s;
    } else {
      cur = joined;
    }
  }
  if (cur) out.push(cur);
  return out;
}

// Two client variants of the same public endpoint. If one is refused, the other is tried.
const TTS_CLIENTS = ['tw-ob', 'gtx'] as const;
let ttsAttempt = 0;
let currentChunk: string | null = null;

function onlineUrl(chunk: string, attempt: number): string {
  const client = TTS_CLIENTS[attempt % TTS_CLIENTS.length];
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=${client}&tl=ko&q=${encodeURIComponent(chunk)}`;
}

function loadChunk(chunk: string): void {
  if (!online) return;
  currentChunk = chunk;
  online.src = onlineUrl(chunk, ttsAttempt);
  online.play().catch(() => {
    onlineOpts?.onError?.('Playback was blocked. Tap Play again.');
    finishOnline();
  });
}

function playNextChunk(): void {
  if (!online) return;
  const next = onlineQueue.shift();
  if (next === undefined) {
    finishOnline();
    return;
  }
  ttsAttempt = 0;
  loadChunk(next);
}

/** Called when the audio element fails to load a chunk. Retries with the other client once, then gives up. */
function onChunkError(): void {
  if (!online) return;
  if (currentChunk !== null && ttsAttempt + 1 < TTS_CLIENTS.length) {
    ttsAttempt += 1;
    loadChunk(currentChunk);
    return;
  }
  onlineOpts?.onError?.('Could not load the online Korean audio. Check your internet connection and try again.');
  finishOnline();
}

function finishOnline(): void {
  const opts = onlineOpts;
  if (online) {
    online.onended = null;
    online.onerror = null;
    online.onplay = null;
    online.pause();
  }
  online = null;
  onlineQueue = [];
  onlineOpts = null;
  currentChunk = null;
  ttsAttempt = 0;
  opts?.onEnd?.();
}

function speakOnline(text: string, opts: SpeakOptions): boolean {
  finishOnline();
  const chunks = splitForTts(text);
  if (chunks.length === 0) {
    opts.onEnd?.();
    return false;
  }
  const el = new Audio();
  el.playbackRate = opts.rate;
  el.preload = 'auto';
  el.onplay = () => opts.onStart?.();
  el.onended = () => playNextChunk();
  el.onerror = () => onChunkError();
  online = el;
  onlineOpts = opts;
  onlineQueue = chunks;
  playNextChunk();
  return true;
}

// ---- Public API ----

export function speakKorean(text: string, opts: SpeakOptions): boolean {
  if (!ttsSupported() || getKoreanVoices().length === 0) {
    return speakOnline(text, opts);
  }
  const synth = window.speechSynthesis;
  finishOnline();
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
  if (online) {
    online.pause();
    return;
  }
  if (ttsSupported()) window.speechSynthesis.pause();
}

export function resumeSpeech(): void {
  if (online) {
    void online.play();
    return;
  }
  if (ttsSupported()) window.speechSynthesis.resume();
}

export function cancelSpeech(): void {
  finishOnline();
  if (ttsSupported()) window.speechSynthesis.cancel();
}
