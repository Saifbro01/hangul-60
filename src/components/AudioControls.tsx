import { Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button } from './ui';

/** Plays one Korean text with play / pause / resume / replay / stop and normal-slow speed. */
export function KoreanPlayer({
  text,
  compact = false,
  onPlay,
}: {
  text: string;
  compact?: boolean;
  onPlay?: () => void;
}) {
  const audio = useKoreanAudio();
  if (!audio.supported) {
    return <p className="text-xs text-slate-500">Audio playback is not supported in this browser.</p>;
  }
  const play = () => {
    onPlay?.();
    audio.speak(text);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" className={compact ? 'px-3 py-1.5' : ''} onClick={play} aria-label={`Play ${text}`}>
        <Volume2 size={16} /> {audio.speaking ? 'Playing…' : 'Play'}
      </Button>
      {audio.speaking && !audio.paused && (
        <Button variant="ghost" onClick={audio.pause} aria-label="Pause">
          <Pause size={16} />
        </Button>
      )}
      {audio.speaking && audio.paused && (
        <Button variant="ghost" onClick={audio.resume} aria-label="Resume">
          <Play size={16} />
        </Button>
      )}
      <Button variant="ghost" onClick={play} aria-label="Replay">
        <RotateCcw size={16} />
      </Button>
      {audio.speaking && (
        <Button variant="ghost" onClick={audio.cancel} aria-label="Stop">
          <Square size={14} />
        </Button>
      )}
      {audio.error && <p className="w-full text-xs text-red-400">{audio.error}</p>}
    </div>
  );
}

/** Full audio panel: speed mode and voice selection, plus a player. */
export function AudioPanel({ text }: { text: string }) {
  const audio = useKoreanAudio();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(['normal', 'slow'] as const).map((m) => (
          <Button
            key={m}
            variant={audio.mode === m ? 'primary' : 'secondary'}
            className="px-3 py-1.5 text-xs"
            onClick={() => audio.setMode(m)}
          >
            {m === 'normal' ? 'Normal speed' : 'Slow practice'}
          </Button>
        ))}
      </div>

      {audio.supported && audio.voices.length > 1 && (
        <label className="block text-xs text-slate-400">
          Korean voice
          <select
            className="mt-1 block w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-slate-100"
            value={audio.voice?.name ?? ''}
            onChange={(e) => audio.setVoiceName(e.target.value)}
          >
            {audio.voices.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </label>
      )}

      {audio.supported && !audio.hasKoreanVoice && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          No Korean voice was found on this device, so the browser may read the Korean with the wrong accent. On
          Windows or Android, install a Korean speech voice in the system settings.
        </p>
      )}

      <KoreanPlayer text={text} />
    </div>
  );
}
