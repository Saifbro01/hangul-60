import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Mic, MicOff, RotateCcw, Square, Volume2, X } from 'lucide-react';
import { Button, Card } from './ui';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import {
  currentRecognitionSupport,
  startKoreanRecognition,
  type RecognitionErrorKind,
} from '../services/speechRecognition';
import { bestAlignment, type SpeechAlignment } from '../utils/speechFeedback';

interface Props {
  target: string;
  prompt: string;
  onAttempt: (recognized: string) => void;
  /** Hide the heading, prompt and target when the page already shows the sentence (Speaking lab). */
  compact?: boolean;
  /** Optional "next sentence" action shown after an attempt (Speaking lab). */
  onNext?: () => void;
}

const ERROR_TEXT: Record<RecognitionErrorKind, string> = {
  'no-speech': 'No speech was detected. Try again and speak closer to the microphone.',
  'not-allowed': 'Microphone permission was blocked. Allow it in your browser settings.',
  network: 'Speech recognition needs an internet connection. Check your connection and try again.',
  'audio-capture': 'No microphone was found. Check your device microphone and try again.',
  aborted: 'Listening stopped. Tap Start speaking to try again.',
  other: 'Speech recognition error: {error}',
};

/** Duolingo-style speaking check: say the sentence, see each word coloured
 *  green (correct), amber (close) or red (wrong/missing) with a score.
 *  Mic permission is requested only on click; nothing is recorded or uploaded —
 *  the browser's own recogniser turns speech into text on the device/service. */
export function SpeechChallenge({ target, prompt, onAttempt, compact = false, onNext }: Props) {
  const { t } = useSettings();
  const { speak, mode, setMode } = useKoreanAudio();
  const support = currentRecognitionSupport();
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [recognized, setRecognized] = useState<string | null>(null);
  const [alignment, setAlignment] = useState<SpeechAlignment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failures, setFailures] = useState(0);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  // Reset when the target changes (new lesson or new challenge)
  useEffect(() => {
    setRecognized(null);
    setAlignment(null);
    setError(null);
    setInterim('');
    setFailures(0);
  }, [target]);

  const start = () => {
    setError(null);
    setInterim('');
    setListening(true);
    const stop = startKoreanRecognition({
      onInterim: (text) => setInterim(text),
      onResult: (alternatives) => {
        const best = bestAlignment(alternatives, target);
        setRecognized(best.transcript);
        setAlignment(best.alignment);
        setInterim('');
        onAttempt(best.transcript);
      },
      onError: (kind, code) => {
        setError(t(ERROR_TEXT[kind], { error: code }));
        setFailures((n) => n + 1);
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
    if (!stop) {
      setListening(false);
      setError(t('Speech recognition is not supported in this browser. Try Chrome on desktop or Android.'));
      return;
    }
    stopRef.current = stop;
  };

  if (!support.supported) {
    return (
      <Card className="space-y-2">
        <p className="text-sm text-slate-300">
          {t('Speech recognition is not available in this browser, so this challenge cannot be checked automatically. Say the phrase aloud yourself and tick the box below.')}
        </p>
        {support.isIOS && (
          <p className="text-sm text-slate-400">
            {t('On iPhone: update iOS, turn on Dictation in Settings → General → Keyboard, allow microphone access for Safari, then reopen this page. Chrome on desktop or Android also works.')}
          </p>
        )}
      </Card>
    );
  }

  const scorePct = alignment ? Math.round(alignment.score * 100) : null;

  return (
    <Card className="space-y-4">
      {!compact && (
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400">{t('Speaking challenge')}</p>
          <p className="mt-1 text-slate-200">{prompt}</p>
          <p className="korean mt-2 text-3xl font-semibold text-ivory">{target}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {!listening ? (
          <Button onClick={start} className="min-h-12 px-5 text-base">
            <Mic size={18} /> {recognized ? t('Try again') : t('Start speaking')}
          </Button>
        ) : (
          <Button variant="danger" onClick={() => stopRef.current?.()} className="min-h-12 px-5 text-base">
            <Square size={15} /> {t('Listening… tap to stop')}
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            setMode('normal');
            speak(target);
          }}
        >
          <Volume2 size={16} /> {t('Listen')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setMode('slow');
            speak(target);
          }}
          aria-pressed={mode === 'slow'}
        >
          <Volume2 size={16} /> {t('Slow')} · 0.6×
        </Button>
        {alignment && onNext && (
          <Button variant="secondary" onClick={onNext}>
            {t('Next sentence')} <ArrowRight size={15} />
          </Button>
        )}
      </div>

      {listening && (
        <div role="status" className="flex items-center gap-3 rounded-xl bg-ink/60 p-4">
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
          </span>
          <p className="korean text-lg text-white">
            {interim || t('Listening… say the sentence now.')}
          </p>
        </div>
      )}

      {error && (
        <div className="space-y-1">
          <p role="alert" className="flex items-start gap-2 text-sm text-red-300">
            <MicOff size={16} className="mt-0.5 shrink-0" /> {error}
          </p>
          {support.isIOS && failures >= 2 && (
            <p className="text-sm text-slate-400">
              {t('On iPhone: update iOS, turn on Dictation in Settings → General → Keyboard, allow microphone access for Safari, then reopen this page. Chrome on desktop or Android also works.')}
            </p>
          )}
        </div>
      )}

      {alignment && scorePct !== null && (
        <div className="space-y-3 rounded-xl bg-ink/60 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-lg font-bold ${
                scorePct >= 92
                  ? 'bg-jade/15 text-jade'
                  : scorePct >= 55
                    ? 'bg-amber-400/15 text-amber-300'
                    : 'bg-red-400/15 text-red-300'
              }`}
            >
              {t('Score {n}%', { n: scorePct })}
            </span>
            <p className="text-sm text-slate-300">
              {scorePct >= 92
                ? t('Excellent — every word matched.')
                : scorePct >= 55
                  ? t('Close. Some syllables differ. Listen to the model again and retry.')
                  : t('The recognized text is quite different from the target. Check the model audio and try again.')}
            </p>
          </div>

          <p className="korean flex flex-wrap gap-x-2 gap-y-1 text-2xl font-semibold leading-snug" aria-label={t('Word by word result')}>
            {alignment.words.map((w, idx) => (
              <span
                key={idx}
                title={w.heard && w.status !== 'correct' ? t('Heard: {text}', { text: w.heard }) : undefined}
                className={
                  w.status === 'correct'
                    ? 'text-jade'
                    : w.status === 'close'
                      ? 'text-amber-300 underline decoration-amber-300/50 decoration-dotted underline-offset-4'
                      : 'text-red-400 underline decoration-red-400/60 underline-offset-4'
                }
              >
                {w.word}
                {w.status === 'correct' ? (
                  <Check size={14} className="mb-2 inline" aria-hidden />
                ) : w.status === 'wrong' ? (
                  <X size={14} className="mb-2 inline" aria-hidden />
                ) : null}
              </span>
            ))}
          </p>
          <p className="text-xs text-slate-400">
            {t('Green = correct, amber = close, red = wrong or missing.')}
          </p>

          <div>
            <p className="text-xs text-slate-400">{t('The browser heard:')}</p>
            <p className="korean mt-1 text-xl text-white">{recognized || t('(nothing recognised)')}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={start}>
              <RotateCcw size={15} /> {t('Try again')}
            </Button>
            {onNext && (
              <Button onClick={onNext}>
                {t('Next sentence')} <ArrowRight size={15} />
              </Button>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {t('The score compares what the browser heard with the target sentence. It is not a full pronunciation analysis.')}
          </p>
        </div>
      )}
    </Card>
  );
}
