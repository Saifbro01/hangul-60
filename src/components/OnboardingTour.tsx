import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BellRing,
  BookOpen,
  Gamepad2,
  GraduationCap,
  Mic,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import {
  TOUR_REPLAY_EVENT,
  TOUR_STEPS,
  hasSeenTour,
  initialTourState,
  markTourSeen,
  tourAutoShowDecision,
  tourReducer,
} from '../lib/tour';
import { completedDays } from '../utils/progressState';

const STEP_ICONS = [Sparkles, GraduationCap, Mic, Gamepad2, BookOpen, Award, BellRing];

/** Horangi, the pet tiger — inline SVG so it works offline, no images. */
export function HorangiCharacter() {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Horangi"
      className="h-24 w-24 shrink-0 animate-bounce motion-reduce:animate-none sm:h-28 sm:w-28"
    >
      {/* ears */}
      <circle cx="28" cy="26" r="13" fill="#f59e0b" />
      <circle cx="92" cy="26" r="13" fill="#f59e0b" />
      <circle cx="28" cy="26" r="6" fill="#fde68a" />
      <circle cx="92" cy="26" r="6" fill="#fde68a" />
      {/* face */}
      <circle cx="60" cy="62" r="44" fill="#fbbf24" />
      {/* stripes */}
      <path d="M60 20v12M42 24l5 10M78 24l-5 10" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
      {/* muzzle */}
      <ellipse cx="60" cy="82" rx="22" ry="15" fill="#fffbeb" />
      {/* eyes */}
      <circle cx="44" cy="58" r="5" fill="#1f2937" />
      <circle cx="76" cy="58" r="5" fill="#1f2937" />
      <circle cx="46" cy="56" r="1.8" fill="#fff" />
      <circle cx="78" cy="56" r="1.8" fill="#fff" />
      {/* nose + smile */}
      <path d="M55 76h10l-5 6z" fill="#e11d48" />
      <path d="M60 82v4M60 86c-3 4-9 4-12 1M60 86c3 4 9 4 12 1" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* cheeks */}
      <circle cx="32" cy="74" r="6" fill="#fda4af" opacity="0.8" />
      <circle cx="88" cy="74" r="6" fill="#fda4af" opacity="0.8" />
      {/* waving paw */}
      <g className="origin-[100px_84px] animate-pulse motion-reduce:animate-none">
        <circle cx="104" cy="80" r="11" fill="#f59e0b" />
        <circle cx="104" cy="80" r="5" fill="#fde68a" />
      </g>
      {/* 한 badge */}
      <circle cx="60" cy="104" r="11" fill="#7c3aed" />
      <text x="60" y="109" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
        한
      </text>
    </svg>
  );
}

/**
 * Clash-of-Clans-style first-login tour: Horangi pops up with a speech bubble,
 * offers Watch/Skip, then walks through the main features. Auto-shows
 * exactly once, only for a signed-in brand-new account (never guests,
 * never existing/returning learners), and is marked seen the moment the
 * offer appears so closing the app cannot make it repeat. Replayable from
 * Settings via the TOUR_REPLAY_EVENT window event.
 */
export function OnboardingTour() {
  const { user, loading } = useAuth();
  const { state, progressReady } = useProgress();
  const { t } = useSettings();
  const { pathname } = useLocation();
  const scope = user?.id ?? 'guest';
  const [open, setOpen] = useState(false);
  const [tour, dispatch] = useReducer(tourReducer, initialTourState);
  const decidedForRef = useRef<string | null>(null);

  // Auto-open exactly once, only on first login of a brand-new account.
  useEffect(() => {
    if (open || decidedForRef.current === scope) return;
    const decision = tourAutoShowDecision({
      pathname,
      seen: hasSeenTour(scope),
      completedCount: completedDays(state).length,
      authLoading: loading,
      signedIn: !!user,
      accountCreatedAt: user?.created_at,
      progressReady,
    });
    if (decision === 'wait') return;
    decidedForRef.current = scope;
    if (decision === 'show') {
      // Mark seen IMMEDIATELY on display — not on Skip/finish — so closing
      // the app, ignoring it, or navigating away never re-shows it.
      markTourSeen(scope);
      setOpen(true);
    } else if (decision === 'suppress') {
      // Existing/returning learner: never interrupt, don't ask again.
      markTourSeen(scope);
    }
    // 'never' (guest / already seen): show nothing, mark nothing.
  }, [pathname, scope, state, loading, open, user, progressReady]);

  // Replay from Settings.
  useEffect(() => {
    const onReplay = () => {
      dispatch('replay');
      setOpen(true);
    };
    window.addEventListener(TOUR_REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(TOUR_REPLAY_EVENT, onReplay);
  }, []);

  if (!open || tour.phase === 'done') return null;

  const close = () => {
    markTourSeen(scope);
    dispatch('finish');
    setOpen(false);
  };
  const step = TOUR_STEPS[tour.step];
  const Icon = STEP_ICONS[tour.step] ?? Sparkles;
  const isLast = tour.step === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={t('Welcome tour')}
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#17131f] p-5 shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={close}
          aria-label={t('Skip tour')}
          className="absolute right-3 top-3 rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>

        <div className="flex items-start gap-3 sm:gap-4">
          <HorangiCharacter />
          {/* Speech bubble */}
          <div className="relative min-w-0 flex-1 rounded-2xl rounded-bl-sm bg-white p-4 text-slate-900">
            {tour.phase === 'offer' ? (
              <>
                <p className="text-base font-bold leading-snug">
                  {t("Hi, I'm Horangi, your pet tiger! Welcome to Hangul 60")}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t('Want a quick tour of the main features? It takes under a minute.')}
                </p>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 text-base font-bold leading-snug">
                  <Icon size={18} className="shrink-0 text-violet-600" />
                  {t(step.title)}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(step.body)}</p>
                {step.route && step.routeLabel && (
                  <Link
                    to={step.route}
                    onClick={close}
                    className="mt-2 inline-block text-sm font-semibold text-violet-700 underline-offset-2 hover:underline"
                  >
                    {t(step.routeLabel)} →
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        {tour.phase === 'steps' && (
          <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
            {TOUR_STEPS.map((s, i) => (
              <span
                key={s.id}
                className={`h-2 rounded-full transition-all ${
                  i === tour.step ? 'w-6 bg-violet-400' : 'w-2 bg-white/20'
                }`}
              />
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {tour.phase === 'offer' ? (
            <>
              <button
                type="button"
                onClick={close}
                className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
              >
                {t('Skip')}
              </button>
              <button
                type="button"
                onClick={() => dispatch('watch')}
                className="rounded-full bg-violet-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-violet-500"
              >
                {t('Watch tour')}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={close}
                className="text-sm font-semibold text-slate-400 transition hover:text-white"
              >
                {t('Skip tour')}
              </button>
              <div className="flex gap-2">
                {tour.step > 0 && (
                  <button
                    type="button"
                    onClick={() => dispatch('back')}
                    className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    {t('Back')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => (isLast ? close() : dispatch('next'))}
                  className="rounded-full bg-violet-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-violet-500"
                >
                  {isLast ? t("Let's start!") : t('Next')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
