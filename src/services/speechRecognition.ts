// Korean speech recognition (SpeechRecognition / webkitSpeechRecognition).
// Must be started from a user click, because browsers ask for microphone permission then.
//
// Catching speech well matters more than finishing fast, so a session:
//  - asks for up to 5 alternatives (the panel scores each against the target
//    and keeps the best — recognisers often rank the right phrase second),
//  - streams interim results so the learner sees words appear as they speak,
//  - stays open through pauses (continuous) and only finishes after a short
//    silence once something was heard, a 20s cap, or the stop button,
//  - delivers interim text if the learner stops before a final result.

type RecognitionCtor = new () => any;

export function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export interface RecognitionSupport {
  supported: boolean;
  isIOS: boolean;
  reason: 'ok' | 'no-api' | 'insecure';
}

/** Pure support check (unit-testable). iOS Safari/PWA exposes
 *  webkitSpeechRecognition on recent versions but it depends on Dictation
 *  being enabled, so the UI shows iPhone-specific guidance either way. */
export function recognitionSupport(env: {
  hasCtor: boolean;
  isSecureContext: boolean;
  userAgent: string;
  maxTouchPoints?: number;
}): RecognitionSupport {
  const ua = env.userAgent;
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) ||
    // iPadOS Safari reports as Macintosh but has touch.
    (/Macintosh/i.test(ua) && (env.maxTouchPoints ?? 0) > 1);
  if (!env.hasCtor) return { supported: false, isIOS, reason: 'no-api' };
  if (!env.isSecureContext) return { supported: false, isIOS, reason: 'insecure' };
  return { supported: true, isIOS, reason: 'ok' };
}

export function currentRecognitionSupport(): RecognitionSupport {
  if (typeof window === 'undefined') {
    return { supported: false, isIOS: false, reason: 'no-api' };
  }
  return recognitionSupport({
    hasCtor: getRecognitionCtor() !== null,
    isSecureContext: window.isSecureContext,
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
  });
}

export function recognitionSupported(): boolean {
  return currentRecognitionSupport().supported;
}

export type RecognitionErrorKind =
  | 'no-speech'
  | 'not-allowed'
  | 'network'
  | 'audio-capture'
  | 'aborted'
  | 'other';

export function classifyRecognitionError(code: string): RecognitionErrorKind {
  switch (code) {
    case 'no-speech':
      return 'no-speech';
    case 'not-allowed':
    case 'service-not-allowed':
      return 'not-allowed';
    case 'network':
      return 'network';
    case 'audio-capture':
      return 'audio-capture';
    case 'aborted':
      return 'aborted';
    default:
      return 'other';
  }
}

export interface RecognitionHandlers {
  /** Final alternatives for the whole utterance (best first as ranked by the browser). */
  onResult: (alternatives: string[]) => void;
  /** Live partial transcript while speaking. */
  onInterim?: (text: string) => void;
  onError: (kind: RecognitionErrorKind, code: string) => void;
  onEnd: () => void;
}

const MAX_LISTEN_MS = 20_000;
const SILENCE_AFTER_SPEECH_MS = 2_200;

/** Starts listening for one Korean phrase. Returns a stop function, or null if unsupported. */
export function startKoreanRecognition(handlers: RecognitionHandlers): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = 'ko-KR';
  rec.interimResults = true;
  rec.continuous = true;
  rec.maxAlternatives = 5;

  let finished = false;
  let finalSegments: string[][] = []; // per segment, its alternatives
  let interim = '';
  let silenceTimer: number | null = null;
  let capTimer: number | null = null;

  const clearTimers = () => {
    if (silenceTimer !== null) window.clearTimeout(silenceTimer);
    if (capTimer !== null) window.clearTimeout(capTimer);
    silenceTimer = null;
    capTimer = null;
  };

  const deliver = () => {
    if (finished) return;
    finished = true;
    clearTimers();
    try {
      rec.stop();
    } catch {
      /* already stopped */
    }
    if (finalSegments.length > 0) {
      // Alternatives for the whole utterance: vary the last segment (where
      // recognisers disagree most), keep earlier segments at their best.
      const head = finalSegments.slice(0, -1).map((alts) => alts[0]).join(' ');
      const alternatives = finalSegments[finalSegments.length - 1].map((alt) =>
        head ? `${head} ${alt}` : alt,
      );
      handlers.onResult(alternatives);
    } else if (interim.trim()) {
      handlers.onResult([interim.trim()]);
    } else {
      handlers.onError('no-speech', 'no-speech');
    }
    handlers.onEnd();
  };

  const armSilenceTimer = () => {
    if (silenceTimer !== null) window.clearTimeout(silenceTimer);
    silenceTimer = window.setTimeout(deliver, SILENCE_AFTER_SPEECH_MS);
  };

  rec.onresult = (event: any) => {
    interim = '';
    for (let i = event.resultIndex ?? 0; i < event.results.length; i++) {
      const result = event.results[i];
      const alts: string[] = [];
      for (let a = 0; a < result.length; a++) {
        const text = result[a]?.transcript?.trim();
        if (text) alts.push(text);
      }
      if (result.isFinal) {
        if (alts.length > 0) finalSegments.push(alts);
      } else if (alts.length > 0) {
        interim = alts[0];
      }
    }
    const heardSoFar = [...finalSegments.map((alts) => alts[0]), interim]
      .filter(Boolean)
      .join(' ');
    if (heardSoFar) {
      handlers.onInterim?.(heardSoFar);
      armSilenceTimer();
    }
  };
  rec.onerror = (event: any) => {
    const kind = classifyRecognitionError(event.error ?? '');
    // 'aborted' fires when we stop() ourselves after delivering; ignore it.
    // 'no-speech' with text already heard: just deliver what we have.
    if (kind === 'aborted' && finished) return;
    if ((kind === 'no-speech' || kind === 'aborted') && (finalSegments.length > 0 || interim.trim())) {
      deliver();
      return;
    }
    if (finished) return;
    finished = true;
    clearTimers();
    handlers.onError(kind, event.error ?? '');
    handlers.onEnd();
  };
  rec.onend = () => {
    // Browser ended on its own (common on iOS after one phrase).
    if (!finished && (finalSegments.length > 0 || interim.trim())) deliver();
    else if (!finished) {
      finished = true;
      clearTimers();
      handlers.onEnd();
    }
  };

  try {
    rec.start();
  } catch {
    return null;
  }
  capTimer = window.setTimeout(deliver, MAX_LISTEN_MS);
  return deliver;
}
