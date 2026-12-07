// Korean text-to-speech.
// 1. If the device has a Korean voice, use the browser's speechSynthesis (works offline).
// 2. If it does not (common on Windows laptops without a Korean voice installed, where speechSynthesis
//    stays silent), play Korean audio through an <audio> element instead. The audio is fetched from our own
//    Supabase Edge Function ("tts"), which fetches it on the server, so the browser never talks to Google
//    directly. If that fails, the browser tries Google's public endpoint itself as a last resort.
//    Online audio needs an internet connection.

import { supabase } from '../lib/supabase';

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
  /** 0–1, defaults to full volume. */
  volume?: number;
  voice?: SpeechSynthesisVoice | null;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

function safeVolume(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
  return Math.min(1, Math.max(0, value));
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

let currentChunk: string | null = null;
let loadToken = 0; // bumps on every chunk load and on finish, so stale fetches are dropped
let objectUrl: string | null = null; // blob URL of server-supplied audio for the current chunk

function releaseObjectUrl(): void {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

/** Asks our Edge Function for one chunk of Korean audio. Returns a blob URL, or null when it is unavailable. */
async function serverAudioUrl(chunk: string): Promise<string | null> {
  const base = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!supabase || !base || !anonKey) return null;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token ?? anonKey;
    const res = await fetch(`${base}/functions/v1/tts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: chunk }),
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (blob.size === 0 || !blob.type.startsWith('audio')) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

// Two client variants of Google's public endpoint, used only as the last resort. If one is refused, the other is tried.
const TTS_CLIENTS = ['tw-ob', 'gtx'] as const;
let ttsAttempt = 0;

function directUrl(chunk: string, attempt: number): string {
  const client = TTS_CLIENTS[attempt % TTS_CLIENTS.length];
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=${client}&tl=ko&q=${encodeURIComponent(chunk)}`;
}

function setSource(src: string): void {
  if (!online) return;
  online.src = src;
  online.play().catch(() => {
    onlineOpts?.onError?.('Playback was blocked. Tap Play again.');
    finishOnline();
  });
}

async function loadChunk(chunk: string): Promise<void> {
  if (!online) return;
  currentChunk = chunk;
  const token = ++loadToken;
  releaseObjectUrl();
  const url = await serverAudioUrl(chunk);
  if (!online || token !== loadToken) {
    if (url) URL.revokeObjectURL(url);
    return;
  }
  if (url) {
    objectUrl = url;
    setSource(url);
    return;
  }
  // The server could not supply audio: let the browser try the public endpoint directly.
  setSource(directUrl(chunk, ttsAttempt));
}

function playNextChunk(): void {
  if (!online) return;
  const next = onlineQueue.shift();
  if (next === undefined) {
    finishOnline();
    return;
  }
  ttsAttempt = 0;
  void loadChunk(next);
}

/** Called when the audio element fails on a chunk. Falls back to the public endpoint, then gives up. */
function onChunkError(): void {
  if (!online || currentChunk === null) return;
  if (objectUrl) {
    // Server audio would not play: switch this chunk to the public endpoint.
    releaseObjectUrl();
    setSource(directUrl(currentChunk, ttsAttempt));
    return;
  }
  if (ttsAttempt + 1 < TTS_CLIENTS.length) {
    ttsAttempt += 1;
    setSource(directUrl(currentChunk, ttsAttempt));
    return;
  }
  onlineOpts?.onError?.('Could not load the Korean audio. Check your internet connection and try again.');
  finishOnline();
}

function finishOnline(): void {
  const opts = onlineOpts;
  loadToken += 1;
  releaseObjectUrl();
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
  el.volume = safeVolume(opts.volume);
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
  utterance.volume = safeVolume(opts.volume);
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
