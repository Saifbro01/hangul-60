import { useMemo } from 'react';
import { Flame } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Card } from './ui';
import { localDateKey } from '../lib/localDate';
import { loginStreak } from '../utils/progressState';
import { buildHeatmap, reviewForecast, weekSummary, type ActivityLevel } from '../lib/weekly';

const LEVEL_CLASS: Record<ActivityLevel, string> = {
  0: 'bg-white/[.05]',
  1: 'bg-accent/20',
  2: 'bg-accent/40',
  3: 'bg-accent/65',
  4: 'bg-accent',
};

function weekdayLabel(key: string, locale: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'short' });
}

function dayLabel(key: string, locale: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}

/**
 * Compact "Your week" card: a 12-week activity heatmap, a 7-day revision
 * forecast and last week's totals. Purely computed from saved progress.
 */
export function WeekRecap() {
  const { state } = useProgress();
  const { t, settings } = useSettings();
  const locale = settings.language === 'bn' ? 'bn-BD' : 'en-GB';
  const today = localDateKey();

  const summary = useMemo(() => weekSummary(state, today), [state, today]);
  const heatmap = useMemo(() => buildHeatmap(state, today, 12), [state, today]);
  const forecast = useMemo(() => reviewForecast(state, today, 7), [state, today]);
  const streak = loginStreak(state, today);

  const activeCells = heatmap.filter((cell) => cell.level > 0).length;
  const maxForecast = Math.max(1, ...forecast.map((day) => day.count));
  const firstDay = heatmap[0]?.key;
  const lastDay = heatmap[heatmap.length - 1]?.key;

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold">{t('Your week')}</h2>
          <p className="mt-1 text-sm text-slate-400">{t('Last seven days of study, plus the revision coming up.')}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[.08] px-3 py-1 text-[11px] font-bold text-accent">
          <Flame size={13} aria-hidden="true" />
          {t('{n}-day streak', { n: streak })}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <WeekStat label={t('Lessons')} value={String(summary.lessons)} />
        <WeekStat label={t('Accuracy')} value={summary.accuracy === null ? '—' : `${summary.accuracy}%`} />
        <WeekStat label={t('Minutes')} value={String(summary.minutes)} />
        <WeekStat label={t('Reviewed')} value={String(summary.reviews)} />
      </div>

      <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#8f897d]">{t('Last 12 weeks')}</p>
          <div
            className="mt-2 grid grid-flow-col gap-1"
            style={{ gridTemplateRows: 'repeat(7, minmax(0, 1fr))' }}
            role="img"
            aria-label={t('Active on {active} of the last {total} days', { active: activeCells, total: heatmap.length })}
          >
            {heatmap.map((cell) => (
              <span
                key={cell.key}
                title={`${dayLabel(cell.key, locale)} · ${cell.minutes} ${t('min')}`}
                className={`h-2.5 w-2.5 rounded-[3px] ${LEVEL_CLASS[cell.level]}`}
                aria-hidden="true"
              />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-[#7c766a]">
            <span>{firstDay ? dayLabel(firstDay, locale) : ''}</span>
            <span className="inline-flex items-center gap-1">
              {t('Less')}
              {([1, 2, 3, 4] as ActivityLevel[]).map((level) => (
                <span key={level} className={`h-2 w-2 rounded-[2px] ${LEVEL_CLASS[level]}`} aria-hidden="true" />
              ))}
              {t('More')}
            </span>
            <span>{lastDay ? dayLabel(lastDay, locale) : ''}</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#8f897d]">{t('Review forecast')}</p>
            <p className="text-[11px] text-[#8f897d]">{t('Next 7 days')}</p>
          </div>
          <div className="mt-2 flex h-16 items-end gap-1.5" role="list" aria-label={t('Review forecast')}>
            {forecast.map((day, index) => (
              <div
                key={day.key}
                role="listitem"
                aria-label={`${dayLabel(day.key, locale)}: ${day.count} ${t('due')}${day.overdue > 0 ? `, ${day.overdue} ${t('overdue')}` : ''}`}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              >
                <span className="text-[9px] font-semibold text-[#a9a295]" aria-hidden="true">
                  {day.count > 0 ? day.count : ''}
                </span>
                <span
                  className={`w-full rounded-t-[4px] ${index === 0 ? 'bg-jade/70' : 'bg-accent/45'}`}
                  style={{ height: `${Math.max(day.count > 0 ? 10 : 3, (day.count / maxForecast) * 100)}%` }}
                  aria-hidden="true"
                />
                <span className="text-[9px] text-[#7c766a]" aria-hidden="true">
                  {weekdayLabel(day.key, locale)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

function WeekStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[.08] bg-white/[.03] px-2.5 py-2">
      <p className="text-[9px] font-semibold uppercase tracking-[.1em] text-[#8f897d]">{label}</p>
      <p className="mt-1 text-lg font-bold tabular-nums text-ivory">{value}</p>
    </div>
  );
}
