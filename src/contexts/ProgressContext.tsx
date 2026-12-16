import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { LessonProgress, ProgressState, QuizAttempt, ReviewRating, Vocab } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from '../components/ui';
import { supabase } from '../lib/supabase';
import { currentStreak, localDateKey } from '../lib/localDate';
import { pullRemote, pushChanges } from '../services/progressService';
import { XP_VALUES, activeDaySet, emptyState, lessonOf, mergeStates, reconcileXp, totalXp, withCompletion } from '../utils/progressState';
import { consumeStreakFreeze, equipReward } from '../lib/rewards';
import { buyOrEquipPetItem, choosePetSpecies, renamePet } from '../lib/pet';
import type { PetSpecies } from '../types';
import { emptyReviewCard, scheduleReview } from '../engine/reviewSchedule';
import { translate } from '../lib/i18n';
import { applyMissionActivity, applyMissionClaim } from '../lib/dailyMission';
import { applyReferralBonusXp } from '../lib/referral';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'error';

interface ProgressValue {
  state: ProgressState;
  sync: SyncStatus;
  /** False until this user's cloud progress has loaded (or guest/local settled). */
  progressReady: boolean;
  lesson: (day: number) => LessonProgress;
  setFlag: (day: number, flag: 'reading' | 'listening' | 'speaking') => void;
  recordQuiz: (day: number, score: number, total: number, wrong: string[]) => void;
  recordFinal: (score: number, total: number, wrong: string[]) => void;
  recordReview: (korean: string, rating: ReviewRating) => void;
  recordSkills: (results: { type: string; correct: boolean }[]) => void;
  recordChallenge: (score: number, total: number) => void;
  recordDay61: (score: number, total: number) => void;
  recordPracticeXp: (xp: number, source?: 'game' | 'dictation') => void;
  claimDailyMission: () => void;
  recordMissionActivity: (kind: string) => void;
  toggleBookmark: (vocab: Vocab) => void;
  addStudyMinute: () => void;
  setLastLesson: (day: number) => void;
  replaceState: (next: ProgressState) => void;
  resetState: () => void;
  recordLogin: () => void;
  equipRewardItem: (itemId: string) => void;
  renamePetTo: (name: string) => void;
  choosePet: (species: PetSpecies) => void;
  buyPetItem: (itemId: string) => void;
  /** Mirrors the server-granted +200 XP referral bonus locally (once). */
  applyReferralBonus: () => void;
}

const ProgressContext = createContext<ProgressValue | null>(null);

const XP = XP_VALUES;

function storageKey(scope: string): string {
  return `hangul60:progress:${scope}`;
}

function loadLocal(scope: string): ProgressState {
  try {
    const raw = localStorage.getItem(storageKey(scope));
    // Reconcile on load so XP earned by older progress is backfilled once.
    return raw ? reconcileXp({ ...emptyState(), ...(JSON.parse(raw) as ProgressState) }) : emptyState();
  } catch {
    return emptyState();
  }
}

function saveLocal(scope: string, state: ProgressState): void {
  try {
    localStorage.setItem(storageKey(scope), JSON.stringify(state));
  } catch {
    // Storage full or blocked: progress still lives in memory for this visit.
  }
}

function bumpDaily(state: ProgressState, delta: { minutes?: number; xp?: number }): ProgressState {
  const key = localDateKey();
  const cur = state.daily[key] ?? { minutes: 0, xp: 0 };
  return {
    ...state,
    daily: {
      ...state.daily,
      [key]: {
        minutes: cur.minutes + (delta.minutes ?? 0),
        xp: cur.xp + (delta.xp ?? 0),
      },
    },
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { show } = useToast();
  const scope = user?.id ?? 'guest';
  const scopeRef = useRef(scope);
  scopeRef.current = scope;

  const [state, setState] = useState<ProgressState>(() => loadLocal(scope));
  const [sync, setSync] = useState<SyncStatus>('local');
  const [progressReady, setProgressReady] = useState(false);

  // Snapshot of what the server is known to hold, used to compute minimal pushes.
  const snapshot = useRef<{ scope: string; state: ProgressState } | null>(null);
  const loginRecorded = useRef<string | null>(null);
  const loginToastShown = useRef<string | null>(null);

  const recordLogin = useCallback(() => {
    const today = localDateKey();
    const token = `${scopeRef.current}:${today}`;
    if (loginRecorded.current === token) return;
    loginRecorded.current = token;
    setState((prev) => {
      const days = prev.loginDays ?? [];
      if (days.includes(today)) return prev;
      const next = bumpDaily({ ...prev, loginDays: [...days, today].sort() }, { xp: XP.login });
      saveLocal(scopeRef.current, next);
      const streak = currentStreak(new Set(next.loginDays), today);
      if (loginToastShown.current !== token) {
        loginToastShown.current = token;
        let language: 'en' | 'bn' = 'en';
        try {
          const stored = JSON.parse(localStorage.getItem('hangul60:settings') || '{}') as { language?: string };
          language = stored.language === 'bn' ? 'bn' : 'en';
        } catch {
          language = 'en';
        }
        show(`${translate(language, 'Day {day} login streak', { day: streak })} 🔥`, 'success');
      }
      return next;
    });
  }, [show]);

  // Load progress whenever the logged-in user changes.
  useEffect(() => {
    if (authLoading) return;
    setProgressReady(false);
    const local = loadLocal(scope);
    setState(local);
    snapshot.current = null;

    if (!user || !supabase) {
      setSync('local');
      setProgressReady(true);
      recordLogin();
      return;
    }

    let cancelled = false;
    setSync('syncing');
    pullRemote(user.id)
      .then(async (remote) => {
        if (cancelled) return;
        // Progress studied as a guest (before signing in) is carried into the account.
        const guest = loadLocal('guest');
        const merged = reconcileXp(mergeStates(mergeStates(local, guest), remote));
        setState(merged);
        saveLocal(scope, merged);
        await pushChanges(user.id, remote, merged);
        // Guest copy is no longer needed once it is in the account. Removing it stops a later reset from being undone.
        try {
          localStorage.removeItem(storageKey('guest'));
        } catch {
          // Storage blocked: the guest copy stays, and merging it again is harmless.
        }
        if (cancelled) return;
        snapshot.current = { scope, state: merged };
        setSync('synced');
        setProgressReady(true);
        recordLogin();
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        recordLogin();
        const offline = typeof navigator !== 'undefined' && !navigator.onLine;
        setSync(offline ? 'offline' : 'error');
        setProgressReady(true);
        show(
          offline
            ? 'You are offline. Progress is saved on this device and will sync later.'
            : `Could not sync progress: ${err instanceof Error ? err.message : 'unknown error'}`,
          'error',
        );
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, authLoading, user?.id, recordLogin]);

  // Push local changes to the server after every state change (only for the signed-in student).
  useEffect(() => {
    const snap = snapshot.current;
    if (!user || !supabase || !snap || snap.scope !== scope) return;
    const uid = user.id;
    const prev = snap.state;
    pushChanges(uid, prev, state)
      .then(() => {
        snapshot.current = { scope, state };
        setSync('synced');
      })
      .catch(() => {
        setSync(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // A streak freeze protects yesterday automatically when exactly one day
  // was missed. consumeStreakFreeze is idempotent, so this settles at once.
  useEffect(() => {
    if (!progressReady) return;
    setState((prev) => {
      const next = consumeStreakFreeze(prev, activeDaySet(prev), totalXp(prev), localDateKey());
      if (next !== prev) saveLocal(scopeRef.current, next);
      return next;
    });
  }, [progressReady, state.daily, state.rewards]);

  const update = useCallback((fn: (s: ProgressState) => ProgressState) => {
    setState((prev) => {
      const next = fn(prev);
      saveLocal(scopeRef.current, next);
      return next;
    });
  }, []);

  const value: ProgressValue = {
    state,
    sync,
    progressReady,
    recordLogin,
    lesson: (day) => lessonOf(state, day),

    setFlag(day, flag) {
      update((s) => {
        const cur = lessonOf(s, day);
        if (cur[flag]) return s;
        const patched: LessonProgress = { ...cur, [flag]: true };
        const lessons = {
          ...s.lessons,
          [String(day)]: withCompletion(patched),
        };
        const wasCompleted = cur.completed;
        const nowCompleted = lessons[String(day)].completed;
        const xp = XP[flag] + (nowCompleted && !wasCompleted ? XP.lesson : 0);
        const next = bumpDaily({ ...s, lessons, lastLessonDay: day }, { xp });
        return flag === 'speaking' ? applyMissionActivity(next, 'speaking') : next;
      });
    },

    recordQuiz(day, score, total, wrong) {
      update((s) => {
        const percent = total > 0 ? Math.round((score / total) * 100) : 0;
        const cur = lessonOf(s, day);
        const attempt: QuizAttempt = {
          id: crypto.randomUUID(),
          day,
          score,
          total,
          date: new Date().toISOString(),
          wrong,
        };
        const lessons = {
          ...s.lessons,
          [String(day)]: withCompletion({
            ...cur,
            quizBest: Math.max(cur.quizBest ?? 0, percent),
          }),
        };
        const wasCompleted = cur.completed;
        const nowCompleted = lessons[String(day)].completed;
        const xp = score * XP.quizPerCorrect + (nowCompleted && !wasCompleted ? XP.lesson : 0);
        return applyMissionActivity(
          bumpDaily(
            { ...s, lessons, attempts: [attempt, ...s.attempts].slice(0, 200), lastLessonDay: day },
            { xp },
          ),
          'lesson',
        );
      });
    },

    recordReview(korean, rating) {
      update((s) => {
        const card = s.reviews?.[korean] ?? emptyReviewCard(korean);
        const next = scheduleReview(card, rating);
        return applyMissionActivity(
          bumpDaily(
            { ...s, reviews: { ...(s.reviews ?? {}), [korean]: next } },
            { xp: rating === 'again' ? 1 : 2 },
          ),
          'words',
        );
      });
    },

    recordSkills(results) {
      if (!results.length) return;
      update((s) => {
        const skills = { ...(s.skills ?? {}) };
        for (const result of results) {
          const current = skills[result.type] ?? { correct: 0, total: 0 };
          skills[result.type] = {
            correct: current.correct + (result.correct ? 1 : 0),
            total: current.total + 1,
          };
        }
        return { ...s, skills };
      });
    },

    recordChallenge(score, total) {
      update((s) => {
        const date = localDateKey();
        const previous = s.challenges?.[date];
        if (previous && previous.score >= score) return s;
        const xp = previous ? Math.max(0, score - previous.score) * 2 : score * 2 + 10;
        return applyMissionActivity(
          bumpDaily(
            {
              ...s,
              challenges: {
              ...(s.challenges ?? {}),
                [date]: { date, score, total, completedAt: new Date().toISOString() },
              },
            },
            { xp },
          ),
          'challenge',
        );
      });
    },

    recordDay61(score, total) {
      // Same best-per-day + XP rule as the daily challenge. Records live in
      // on-device progress only (no cloud table yet), so they never block sync.
      update((s) => {
        const date = localDateKey();
        const previous = s.day61?.[date];
        if (previous && previous.score >= score) return s;
        const xp = previous ? Math.max(0, score - previous.score) * 2 : score * 2 + 10;
        return bumpDaily(
          {
            ...s,
            day61: {
              ...(s.day61 ?? {}),
              [date]: { date, score, total, completedAt: new Date().toISOString() },
            },
          },
          { xp },
        );
      });
    },

    recordPracticeXp(xp, source = 'game') {
      // XP from practice games (speed round, dictation). Capped per call and
      // stored in the daily ledger, so it syncs like every other XP source.
      // Also stamps daily-mission activity (game vs dictation).
      const amount = Math.max(0, Math.min(50, Math.round(xp)));
      if (!amount) return;
      update((s) => applyMissionActivity(bumpDaily(s, { xp: amount }), source));
    },

    claimDailyMission() {
      // Bonus XP once per day; applyMissionClaim no-ops when unfinished or
      // already claimed, and writes the bonus into the synced daily ledger.
      update((s) => applyMissionClaim(s));
    },

    recordMissionActivity(kind) {
      update((s) => applyMissionActivity(s, kind));
    },

    recordFinal(score, total, wrong) {      // Final exam attempts use the id prefix "final-" and are stored against day 60.
      // They do not change the Day 60 daily test score.
      update((s) => {
        const attempt: QuizAttempt = {
          id: `final-${Date.now()}`,
          day: 60,
          score,
          total,
          date: new Date().toISOString(),
          wrong,
        };
        return bumpDaily(
          { ...s, attempts: [attempt, ...s.attempts].slice(0, 200) },
          { xp: score * XP.quizPerCorrect },
        );
      });
    },

    toggleBookmark(vocab) {
      update((s) => {
        const exists = s.bookmarks.some((b) => b.korean === vocab.korean);
        return {
          ...s,
          bookmarks: exists ? s.bookmarks.filter((b) => b.korean !== vocab.korean) : [...s.bookmarks, vocab],
        };
      });
    },

    addStudyMinute() {
      update((s) => bumpDaily(s, { minutes: 1 }));
    },

    setLastLesson(day) {
      update((s) => (s.lastLessonDay === day ? s : { ...s, lastLessonDay: day }));
    },

    replaceState(next) {
      update(() => reconcileXp(next));
    },

    equipRewardItem(itemId) {
      update((s) => equipReward(s, itemId, totalXp(s)));
    },

    renamePetTo(name) {
      update((s) => renamePet(s, name));
    },

    choosePet(species) {
      update((s) => choosePetSpecies(s, species, totalXp(s)));
    },

    buyPetItem(itemId) {
      update((s) => buyOrEquipPetItem(s, itemId, totalXp(s)));
    },

    applyReferralBonus() {
      update((s) => applyReferralBonusXp(s));
    },

    resetState() {
      update(() => emptyState());
    },
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
