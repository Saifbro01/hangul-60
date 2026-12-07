import { Gauge, Play, Square, Volume2 } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { useKoreanAudio } from '../../hooks/useKoreanAudio';
import { Button } from '../ui';

const SAMPLE = '안녕하세요. 오늘도 한국어를 공부해요.';

/** Voice, speed, volume and auto-play controls for Korean text-to-speech. */
export function AudioSection() {
  const { settings, setAudio, t } = useSettings();
  const audio = useKoreanAudio();
  const { rate, volume, autoPlay, voiceName } = settings.audio;

  return (
    <section aria-labelledby="audio-settings-title" className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Volume2 size={18} />
        </span>
        <div>
          <h2 id="audio-settings-title" className="text-lg font-semibold text-ivory">{t('Audio')}</h2>
          <p className="text-sm text-slate-400">{t('Korean audio, voice and speed')}</p>
        </div>
      </div>

      {audio.hasKoreanVoice ? (
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-slate-300">{t('Korean voice')}</span>
          <select
            className="w-full rounded-xl border border-white/10 bg-ink px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-accent"
            value={audio.voice?.name ?? voiceName}
            onChange={(event) => audio.setVoiceName(event.target.value)}
          >
            <option value="">{t('Device default')}</option>
            {audio.voices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2.5 text-xs leading-relaxed text-amber-100">
          {t('No Korean voice is installed on this device. Online audio will be used instead (needs internet).')}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block space-y-2 text-sm">
          <span className="flex items-center justify-between font-medium text-slate-300">
            <span className="inline-flex items-center gap-1.5"><Gauge size={14} /> {t('Speaking speed')}</span>
            <span className="tabular-nums text-accent">{rate.toFixed(1)}×</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.1}
            value={rate}
            onChange={(event) => setAudio({ rate: Number(event.target.value) })}
            className="w-full accent-[var(--th-accent,#d9b878)]"
            aria-label={t('Speaking speed')}
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span className="flex items-center justify-between font-medium text-slate-300">
            <span className="inline-flex items-center gap-1.5"><Volume2 size={14} /> {t('Volume')}</span>
            <span className="tabular-nums text-accent">{Math.round(volume * 100)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => setAudio({ volume: Number(event.target.value) })}
            className="w-full accent-[var(--th-accent,#d9b878)]"
            aria-label={t('Volume')}
          />
        </label>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-3">
        <input
          type="checkbox"
          checked={autoPlay}
          onChange={(event) => setAudio({ autoPlay: event.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-white/20 accent-[var(--th-accent,#d9b878)]"
        />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-slate-200">{t('Auto-play on lessons')}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">
            {t('When audio controls appear, play the Korean text automatically after your first tap anywhere in the app.')}
          </span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => (audio.speaking ? audio.cancel() : audio.speak(SAMPLE))}
          disabled={!audio.supported}
        >
          {audio.speaking ? <><Square size={15} /> Stop</> : <><Play size={15} /> {t('Play a short sample')}</>}
        </Button>
        <span className="korean text-sm text-slate-400">{SAMPLE}</span>
      </div>

      {audio.error && <p className="text-xs text-red-400" role="alert">{audio.error}</p>}
    </section>
  );
}
