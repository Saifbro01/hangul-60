import { useEffect, useRef } from 'react';
import { Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { useSettings } from '../contexts/SettingsContext';
import { hasInteracted } from '../lib/interaction';
import { Button } from './ui';

/** Plays one Korean text with play / pause / resume / replay / stop and normal-slow speed. */
export function KoreanPlayer({
  text,
  compact = false,
  autoPlay = false,
  onPlay,
}: {
  text: string;
  compact?: boolean;
  /** Opt in to the global auto-play setting. Use on single-player surfaces only. */
  autoPlay?: boolean;
  onPlay?: () => void;
}) {
  const audio = useKoreanAudio();
  const { settings, t } = useSettings();
  const spoken = useRef(false);
  const speakRef = useRef(audio.speak);
  speakRef.current = audio.speak;
  const onPlayRef = useRef(onPlay);
  onPlayRef.current = onPlay;

  useEffect(() => {
    spoken.current = false;
  }, [text]);

  // Auto-play waits for the first real gesture (browser policy) and then plays
  // once per mounted player. It never fights the browser when audio is blocked.
  useEffect(() => {
    if (!autoPlay || !settings.audio.autoPlay || spoken.current) return;
    if (!audio.supported || !hasInteracted()) return;
    spoken.current = true;
    const timer = window.setTimeout(() => {
      onPlayRef.current?.();
      speakRef.current(text);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [text, autoPlay, settings.audio.autoPlay, audio.supported]);

  if (!audio.supported) {
    return <p className="text-xs text-slate-500">{t('Audio playback is not supported in this browser.')}</p>;
  }
  const play = () => {
    onPlay?.();
    audio.speak(text);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" className={compact ? 'min-h-11 min-w-11 px-3 py-1.5' : 'min-h-11'} onClick={play} aria-label={t('Play {text}', { text })}>
        <Volume2 size={16} /> {audio.speaking ? t('Playing…') : t('Play')}
      </Button>
      {audio.speaking && !audio.paused && (
        <Button variant="ghost" className="min-h-11 min-w-11" onClick={audio.pause} aria-label={t('Pause')}>
          <Pause size={16} />
        </Button>
      )}
      {audio.speaking && audio.paused && (
        <Button variant="ghost" className="min-h-11 min-w-11" onClick={audio.resume} aria-label={t('Resume')}>
          <Play size={16} />
        </Button>
      )}
      <Button variant="ghost" className="min-h-11 min-w-11" onClick={play} aria-label={t('Replay')}>
        <RotateCcw size={16} />
      </Button>
      {audio.speaking && (
        <Button variant="ghost" className="min-h-11 min-w-11" onClick={audio.cancel} aria-label={t('Stop')}>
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
  const { t } = useSettings();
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
            {m === 'normal' ? t('Normal speed') : t('Slow practice')}
          </Button>
        ))}
      </div>

      {audio.supported && audio.voices.length > 1 && (
        <label className="block text-xs text-slate-400">
          {t('Korean voice')}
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
          {t('No Korean voice is installed on this device, so the app plays online audio instead (needs internet). For offline audio, install a Korean speech voice in your system settings.')}
        </p>
      )}

      <KoreanPlayer text={text} autoPlay />
    </div>
  );
}
