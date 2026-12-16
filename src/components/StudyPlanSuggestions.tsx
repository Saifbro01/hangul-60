import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { getLesson } from '../data/lessons';
import { lessonTitle } from '../lib/lessonText';
import type { StudySuggestion } from '../lib/studyPlan';

/**
 * Ordered suggested next topics from the first-login answers. Shared by the
 * Start guide and the dashboard so the plan keeps guiding after day one.
 */
export function StudyPlanSuggestions({
  suggestions,
  onNavigate,
}: {
  suggestions: StudySuggestion[];
  onNavigate?: () => void;
}) {
  const { t, settings } = useSettings();
  return (
    <ol className="space-y-2">
      {suggestions.map((step, index) => {
        const lesson = step.day ? getLesson(step.day) : null;
        return (
          <li key={step.id}>
            <Link
              to={step.to}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-3 transition hover:border-accent/30 hover:bg-white/[.05]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-accent/20 bg-accent/[.08] text-xs font-bold text-accent">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ivory">
                  {lesson
                    ? `${t('Day {day}', { day: lesson.day })} · ${lessonTitle(lesson, settings.language)}`
                    : t(step.titleKey)}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#a9a295]">{t(step.textKey)}</span>
              </span>
              <span className="shrink-0 text-[11px] font-semibold text-[#8f897d]">
                {step.minutes} {t('min')}
              </span>
              <ArrowRight size={15} className="shrink-0 text-accent" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
