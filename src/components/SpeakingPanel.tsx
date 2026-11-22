import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square } from 'lucide-react';
import { Button, Card } from './ui';
import { recognitionSupported, startKoreanRecognition } from '../services/speechRecognition';
import { compareSpeech, type SpeechFeedback } from '../utils/speechFeedback';

interface Props {
  target: string;
  prompt: string;
  onAttempt: (recognized: string) => void;
}

/** Speech recognition attempt + text-match feedback. Mic permission is requested only on click.
 *  Nothing is recorded, uploaded or downloaded. */
export function SpeechChallenge({ target, prompt, onAttempt }: Props) {
  const supported = recognitionSupported();
  const [listening, setListening] = useState(false);
  const [recognized, setRecognized] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<SpeechFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  // Reset when the target changes (new lesson or new challenge)
  useEffect(() => {
    setRecognized(null);
    setFeedback(null);
    setError(null);
  }, [target]);

  const start = () => {
    setError(null);
    setListening(true);
    const stop = startKoreanRecognition({
      onResult: (text) => {
        setRecognized(text);
        setFeedback(compareSpeech(text, target));
        onAttempt(text);
      },
      onError: (msg) => {
        setError(msg);
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
    if (!stop) {
      setListening(false);
      setError('Speech recognition is not supported in this browser. Try Chrome on desktop or Android.');
      return;
    }
    stopRef.current = stop;
  };

  if (!supported) {
    return (
      <Card>
        <p className="text-sm text-slate-300">
          Speech recognition is not available in this browser, so this challenge cannot be checked automatically. Say the
          phrase aloud yourself and tick the box below.
        </p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wider text-slate-400">Speaking challenge</p>
        <p className="mt-1 text-slate-200">{prompt}</p>
        <p className="korean mt-2 text-3xl font-bold text-white">{target}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {!listening ? (
          <Button onClick={start}>
            <Mic size={16} /> {recognized ? 'Try again' : 'Start speaking'}
          </Button>
        ) : (
          <Button variant="danger" onClick={() => stopRef.current?.()}>
            <Square size={14} /> Listening… tap to stop
          </Button>
        )}
      </div>

      {error && (
        <p className="flex items-start gap-2 text-sm text-red-300">
          <MicOff size={16} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {recognized !== null && (
        <div className="rounded-xl bg-ink/60 p-4">
          <p className="text-xs text-slate-400">The browser heard:</p>
          <p className="korean mt-1 text-xl text-white">{recognized || '(nothing recognised)'}</p>
          {feedback && (
            <p
              className={`mt-3 text-sm ${
                feedback.level === 'match' ? 'text-green-300' : feedback.level === 'close' ? 'text-amber-300' : 'text-red-300'
              }`}
            >
              {feedback.message}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
