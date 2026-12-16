import { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Languages,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import {
  STORIES,
  getStory,
  gradeStory,
  loadStoryProgress,
  recordStoryCompletion,
  saveStoryProgress,
  storiesCompletedCount,
  storyGlossary,
  storyXp,
  type Story,
  type StoryProgress,
  type StorySentence,
} from '../lib/stories';

type TranslationMode = 'off' | 'en' | 'bn';

function levelLabel(level: Story['level']): string {
  return level === 1 ? 'Level 1 · Starter' : level === 2 ? 'Level 2 · Growing' : 'Level 3 · TOPIK I';
}

/** Korean sentence with glossary words highlighted. */
function Highlighted({ sentence }: { sentence: StorySentence }) {
  const words = [...sentence.vocab].sort((a, b) => b.ko.length - a.ko.length);
  if (!words.length) return <>{sentence.ko}</>;
  const pattern = new RegExp(`(${words.map((w) => w.ko.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  const parts = sentence.ko.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        words.some((w) => w.ko === part) ? (
          <mark key={i} className="rounded bg-accent/15 px-0.5 text-[#f1e1bd] underline decoration-accent/50 decoration-dotted underline-offset-4">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function StoryList({ progress }: { progress: StoryProgress }) {
  const { t, settings } = useSettings();
  const bn = settings.language === 'bn';
  const done = storiesCompletedCount(progress);
  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-[rgba(233,206,160,.14)] bg-[linear-gradient(125deg,rgba(217,184,120,.1),rgba(255,255,255,.015)_45%,rgba(131,183,163,.07))] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[.14] blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <BookOpen size={12} /> {t('Read real Korean')}
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-ivory md:text-4xl">{t('Story mode')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('Short original stories from your course words. Tap a sentence to hear it, peek at the Bangla or English, then answer a few questions.')}
          </p>
          <p className="mt-3 text-xs font-semibold text-accent">
            {t('{done} of {total} stories finished', { done, total: STORIES.length })}
          </p>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {STORIES.map((story) => {
          const entry = progress[story.id];
          return (
            <Link
              key={story.id}
              to={`/stories/${story.id}`}
              className="group flex flex-col rounded-2xl border border-accent/20 bg-accent/[.04] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-[.14em] text-accent">{t(levelLabel(story.level))}</span>
                {entry ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-jade">
                    <CheckCircle2 size={13} /> {t('Best {best}/{total}', { best: entry.best, total: entry.total })}
                  </span>
                ) : (
                  <ArrowRight size={15} className="text-accent opacity-70 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
                )}
              </div>
              <h2 className="mt-2 text-lg font-semibold text-ivory">{story.titleKo}</h2>
              <p className="text-sm text-[#a9a295]">{bn ? story.titleBn : story.titleEn}</p>
              <span className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#8f897d]">
                <span className="inline-flex items-center gap-1">
                  <Clock size={11} /> {t('{n} min read', { n: story.minutes })}
                </span>
                <span>{t('From Day {n}', { n: story.fromDay })}</span>
                <span>{t('{n} questions', { n: story.questions.length })}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function StoryReader({
  story,
  progress,
  onComplete,
}: {
  story: Story;
  progress: StoryProgress;
  onComplete: (story: Story, correct: number) => number;
}) {
  const { t, settings } = useSettings();
  const { speak } = useKoreanAudio();
  const bn = settings.language === 'bn';
  const [mode, setMode] = useState<TranslationMode>(bn ? 'bn' : 'en');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [answers, setAnswers] = useState<(number | null)[]>(() => story.questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [earnedXp, setEarnedXp] = useState<number | null>(null);
  const awardedRef = useRef(false);
  const glossary = useMemo(() => storyGlossary(story), [story]);
  const grade = gradeStory(story, answers);
  const allAnswered = answers.every((answer) => answer !== null);
  const entry = progress[story.id];

  const toggleReveal = (index: number) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const check = () => {
    if (!allAnswered || awardedRef.current) return;
    awardedRef.current = true;
    setChecked(true);
    setEarnedXp(onComplete(story, grade.correct));
  };

  const retry = () => {
    awardedRef.current = false;
    setAnswers(story.questions.map(() => null));
    setChecked(false);
    setEarnedXp(null);
  };

  const nextStory = STORIES[STORIES.findIndex((item) => item.id === story.id) + 1];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/stories" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
        <ArrowLeft size={15} /> {t('All stories')}
      </Link>

      <header>
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-accent">{t(levelLabel(story.level))}</p>
        <h1 className="mt-2 text-3xl font-semibold text-ivory md:text-4xl">{story.titleKo}</h1>
        <p className="mt-1 text-sm text-[#a9a295]">{bn ? story.titleBn : story.titleEn}</p>
        {entry && (
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-jade">
            <CheckCircle2 size={13} /> {t('Finished before · best {best}/{total}', { best: entry.best, total: entry.total })}
          </p>
        )}
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => speak(story.sentences.map((sentence) => sentence.ko).join(' '))}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent px-3.5 text-sm font-bold text-[#191307] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Play size={15} /> {t('Listen to the whole story')}
        </button>
        <div className="inline-flex overflow-hidden rounded-xl border border-white/10" role="group" aria-label={t('Translation')}>
          {(
            [
              ['off', t('Korean only')],
              ['bn', 'বাংলা'],
              ['en', 'English'],
            ] as [TranslationMode, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={`min-h-11 px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                mode === value ? 'bg-accent/20 text-[#f1e1bd]' : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#8f897d]">
          <Languages size={12} /> {t('Tap a sentence to hear it. Tap the eye to peek at one translation.')}
        </span>
      </div>

      <ol className="space-y-2.5">
        {story.sentences.map((sentence, index) => {
          const showTranslation = mode !== 'off' || revealed.has(index);
          const translationLang = mode === 'off' ? (bn ? 'bn' : 'en') : mode;
          return (
            <li key={index} className="rounded-2xl border border-white/[.07] bg-white/[.02] p-4">
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => speak(sentence.ko)}
                  aria-label={`${t('Hear this sentence')}: ${sentence.ko}`}
                  className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
                >
                  <span className="flex items-start gap-2">
                    <Volume2 size={16} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                    <span className="text-lg leading-relaxed text-ivory">
                      <Highlighted sentence={sentence} />
                    </span>
                  </span>
                </button>
                {mode === 'off' && (
                  <button
                    type="button"
                    onClick={() => toggleReveal(index)}
                    aria-label={revealed.has(index) ? t('Hide translation') : t('Show translation')}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-slate-400 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {revealed.has(index) ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                )}
              </div>
              {showTranslation && (
                <p className="mt-2 pl-6 text-sm leading-relaxed text-[#a9a295]">
                  {translationLang === 'bn' ? sentence.bn : sentence.en}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <section aria-label={t('Key words')} className="rounded-2xl border border-white/[.07] bg-white/[.02] p-4">
        <h2 className="text-xs font-bold uppercase tracking-[.2em] text-[#8f897d]">{t('Key words')}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {glossary.map((word) => (
            <button
              key={word.ko}
              type="button"
              onClick={() => speak(word.ko)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-accent/20 bg-accent/[.05] px-3 text-sm transition hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Volume2 size={13} className="text-accent" aria-hidden="true" />
              <span className="font-semibold text-ivory">{word.ko}</span>
              <span className="text-[#a9a295]">{bn ? word.bn : word.en}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-label={t('Check your understanding')} className="space-y-4">
        <h2 className="text-xl font-semibold text-ivory">{t('Check your understanding')}</h2>
        {story.questions.map((question, qi) => (
          <fieldset key={qi} className="rounded-2xl border border-white/[.07] bg-white/[.02] p-4">
            <legend className="px-1 text-sm font-semibold text-ivory">
              {qi + 1}. {bn ? question.qBn : question.qEn}
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {question.options.map((option, oi) => {
                const selected = answers[qi] === oi;
                const isAnswer = question.answer === oi;
                const tone = checked
                  ? isAnswer
                    ? 'border-jade/50 bg-jade/10 text-ivory'
                    : selected
                      ? 'border-red-400/50 bg-red-500/10 text-ivory'
                      : 'border-white/10 text-slate-400'
                  : selected
                    ? 'border-accent/60 bg-accent/15 text-ivory'
                    : 'border-white/10 text-slate-300 hover:bg-white/5';
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={checked}
                    aria-pressed={selected}
                    onClick={() => setAnswers((prev) => prev.map((value, i) => (i === qi ? oi : value)))}
                    className={`min-h-11 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${tone}`}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      {checked && isAnswer && <Check size={14} className="text-jade" aria-hidden="true" />}
                      {checked && selected && !isAnswer && <X size={14} className="text-red-300" aria-hidden="true" />}
                      {option.ko}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#a9a295]">{bn ? option.bn : option.en}</span>
                  </button>
                );
              })}
            </div>
            {checked && (
              <p className={`mt-3 text-sm leading-relaxed ${grade.results[qi] ? 'text-jade' : 'text-amber-200'}`} role="status">
                {grade.results[qi] ? t('Correct!') : t('Not quite.')} {bn ? question.explainBn : question.explainEn}
              </p>
            )}
          </fieldset>
        ))}

        {!checked ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={check}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-bold text-[#191307] transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Check size={15} /> {t('Check answers')}
          </button>
        ) : (
          <div className="rounded-2xl border border-accent/25 bg-accent/[.06] p-4" role="status">
            <p className="flex items-center gap-2 font-semibold text-ivory">
              <Sparkles size={16} className="text-accent" aria-hidden="true" />
              {t('Story finished: {correct} of {total} correct', { correct: grade.correct, total: grade.total })}
              {earnedXp !== null && earnedXp > 0 && <span className="text-accent">+{earnedXp} XP</span>}
            </p>
            {earnedXp === 0 && (
              <p className="mt-1 text-xs text-[#a9a295]">{t('No new XP this time — beat your best score to earn more.')}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={retry}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/10 px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCcw size={14} /> {t('Read again')}
              </button>
              {nextStory && (
                <Link
                  to={`/stories/${nextStory.id}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent px-3.5 text-sm font-bold text-[#191307] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {t('Next story')} <ArrowRight size={14} />
                </Link>
              )}
              <Link
                to="/stories"
                className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {t('All stories')}
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function StoriesPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { recordPracticeXp } = useProgress();
  const userId = user?.id ?? null;
  const [progress, setProgress] = useState<StoryProgress>(() => loadStoryProgress(userId));
  const [loadedFor, setLoadedFor] = useState(userId);
  if (loadedFor !== userId) {
    setLoadedFor(userId);
    setProgress(loadStoryProgress(userId));
  }

  const complete = (story: Story, correct: number): number => {
    const xp = storyXp(story, correct, progress[story.id]?.best ?? null);
    const next = recordStoryCompletion(progress, story, correct);
    setProgress(next);
    saveStoryProgress(userId, next);
    if (xp > 0) recordPracticeXp(xp);
    return xp;
  };

  if (!id) return <StoryList progress={progress} />;
  const story = getStory(id);
  if (!story) return <Navigate to="/stories" replace />;
  return <StoryReader key={story.id} story={story} progress={progress} onComplete={complete} />;
}
