// Korean speech recognition (SpeechRecognition / webkitSpeechRecognition).
// Must be started from a user click, because browsers ask for microphone permission then.

type RecognitionCtor = new () => any;

export function getRecognitionCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognitionSupported(): boolean {
  return typeof window !== 'undefined' && getRecognitionCtor() !== null;
}

export interface RecognitionHandlers {
  onResult: (text: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}

/** Starts listening for one Korean phrase. Returns a stop function, or null if unsupported. */
export function startKoreanRecognition(handlers: RecognitionHandlers): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = 'ko-KR';
  rec.interimResults = false;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  rec.onresult = (event: any) => {
    const transcript: string = event.results?.[0]?.[0]?.transcript ?? '';
    handlers.onResult(transcript);
  };
  rec.onerror = (event: any) => {
    if (event.error === 'no-speech') handlers.onError('No speech was detected. Try again and speak closer to the microphone.');
    else if (event.error === 'not-allowed') handlers.onError('Microphone permission was blocked. Allow it in your browser settings.');
    else handlers.onError(`Recognition error: ${event.error}`);
  };
  rec.onend = () => handlers.onEnd();
  rec.start();
  return () => rec.stop();
}
