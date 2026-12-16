// Supabase sync for progress. Every query is filtered by the logged-in user's id,
// and RLS on the server enforces the same rule.
import { supabase } from '../lib/supabase';
import type { ChallengeRecord, LessonProgress, ProgressState, QuizAttempt, ReviewCard, SkillStat, Vocab } from '../types';
import { emptyState, withCompletion } from '../utils/progressState';

/** Smart-revision tables are optional until migration 0010 is applied. */
let smartSyncSupported: boolean | null = null;

/** Day 61+ table is optional until migration 0012 is applied. */
let day61SyncSupported: boolean | null = null;

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: string; message?: string; details?: string };
  return (
    candidate.code === '42P01' ||
    candidate.code === 'PGRST205' ||
    /does not exist|schema cache/i.test(`${candidate.message ?? ''} ${candidate.details ?? ''}`)
  );
}

function db() {
  if (!supabase) throw new Error('Cloud sync is not configured.');
  return supabase;
}

export async function pullRemote(userId: string): Promise<ProgressState> {
  const client = db();
  const [progress, attempts, bookmarks, activity] = await Promise.all([
    client.from('user_progress').select('*').eq('user_id', userId),
    client
      .from('quiz_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(200),
    client.from('vocabulary_bookmarks').select('*').eq('user_id', userId),
    client.from('daily_activity').select('*').eq('user_id', userId),
  ]);
  for (const res of [progress, attempts, bookmarks, activity]) {
    if (res.error) throw res.error;
  }

  const state = emptyState();

  for (const row of (progress.data ?? []) as any[]) {
    state.lessons[String(row.lesson_id)] = withCompletion({
      reading: !!row.reading_completed,
      listening: !!row.listening_completed,
      speaking: !!row.speaking_completed,
      quizBest: row.quiz_score ?? null,
      completed: !!row.lesson_completed,
      completedAt: row.completed_at ?? null,
    });
  }

  state.attempts = ((attempts.data ?? []) as any[]).map((row) => ({
    id: row.answers?.clientId ?? `r${row.id}`,
    day: row.lesson_id,
    score: row.score,
    total: row.total_questions,
    date: row.created_at,
    wrong: Array.isArray(row.answers?.wrong) ? row.answers.wrong : [],
  }));

  state.bookmarks = ((bookmarks.data ?? []) as any[]).map((row) => ({
    korean: row.korean_word,
    romanization: row.romanization ?? '',
    bangla: row.bangla_meaning ?? '',
    english: row.english_meaning ?? '',
  }));

  for (const row of (activity.data ?? []) as any[]) {
    const activityDate = String(row.activity_date);
    state.loginDays = [...(state.loginDays ?? []), activityDate];
    state.daily[activityDate] = {
      minutes: row.minutes_studied ?? 0,
      xp: row.xp_earned ?? 0,
    };
  }

  // Optional smart-revision data. Missing tables mean migration 0010 has not been applied yet.
  if (smartSyncSupported !== false) {
    try {
      const [reviews, skills, challenges] = await Promise.all([
        client.from('review_cards').select('*').eq('user_id', userId),
        client.from('skill_stats').select('*').eq('user_id', userId),
        client.from('daily_challenges').select('*').eq('user_id', userId),
      ]);
      const error = reviews.error ?? skills.error ?? challenges.error;
      if (error) throw error;
      smartSyncSupported = true;

      const reviewMap: Record<string, ReviewCard> = { ...(state.reviews ?? {}) };
      for (const row of (reviews.data ?? []) as any[]) {
        reviewMap[row.korean_word] = {
          korean: row.korean_word,
          due: String(row.due_date).slice(0, 10),
          interval: Number(row.interval_days) || 0,
          ease: Number(row.ease) || 2.5,
          reps: Number(row.reps) || 0,
          lapses: Number(row.lapses) || 0,
          lastReviewed: row.last_reviewed ?? null,
        };
      }
      state.reviews = reviewMap;

      const skillMap: Record<string, SkillStat> = { ...(state.skills ?? {}) };
      for (const row of (skills.data ?? []) as any[]) {
        skillMap[row.skill] = { correct: Number(row.correct) || 0, total: Number(row.total) || 0 };
      }
      state.skills = skillMap;

      const challengeMap: Record<string, ChallengeRecord> = { ...(state.challenges ?? {}) };
      for (const row of (challenges.data ?? []) as any[]) {
        const date = String(row.challenge_date).slice(0, 10);
        challengeMap[date] = {
          date,
          score: Number(row.score) || 0,
          total: Number(row.total) || 0,
          completedAt: row.completed_at ?? new Date().toISOString(),
        };
      }
      state.challenges = challengeMap;
    } catch (error) {
      if (isMissingTable(error)) smartSyncSupported = false;
    }
  }

  // Optional Day 61+ sessions. Missing table means migration 0012 has not
  // been applied yet; records then stay device-local until it is.
  if (day61SyncSupported !== false) {
    try {
      const sessions = await client.from('day61_sessions').select('*').eq('user_id', userId);
      if (sessions.error) throw sessions.error;
      day61SyncSupported = true;

      const day61Map: Record<string, ChallengeRecord> = { ...(state.day61 ?? {}) };
      for (const row of (sessions.data ?? []) as any[]) {
        const date = String(row.session_date).slice(0, 10);
        day61Map[date] = {
          date,
          score: Number(row.score) || 0,
          total: Number(row.total) || 0,
          completedAt: row.completed_at ?? new Date().toISOString(),
        };
      }
      state.day61 = day61Map;
    } catch (error) {
      if (isMissingTable(error)) day61SyncSupported = false;
    }
  }

  return state;
}

/** Deletes all of this student's progress rows. RLS also restricts this to the caller's own rows. */
export async function deleteRemoteProgress(userId: string): Promise<void> {
  const client = db();
  for (const table of [
    'user_progress',
    'quiz_attempts',
    'vocabulary_bookmarks',
    'speaking_attempts',
    'daily_activity',
    'review_cards',
    'skill_stats',
    'daily_challenges',
    'day61_sessions',
    'push_subscriptions',
    'achievements',
  ]) {
    const { error } = await client.from(table).delete().eq('user_id', userId);
    if (error && !isMissingTable(error)) throw error;
  }
}

/**
 * Clears the personal fields of the profile row. RLS allows own-row updates but
 * not deletes, so the login email itself is removed only by the project owner.
 */
export async function clearRemoteProfile(userId: string): Promise<void> {
  const client = db();
  const { error } = await client
    .from('profiles')
    .update({ full_name: '', email: null, avatar_url: null })
    .eq('id', userId);
  if (error) throw error;
}

/** Pushes only what differs between `prev` and `next`. */
export async function pushChanges(userId: string, prev: ProgressState, next: ProgressState): Promise<void> {
  const client = db();
  const now = new Date().toISOString();

  // 1. Lesson progress rows
  const lessonRows = Object.entries(next.lessons)
    .filter(([key, lp]) => JSON.stringify(prev.lessons[key] ?? null) !== JSON.stringify(lp))
    .map(([key, lp]: [string, LessonProgress]) => ({
      user_id: userId,
      lesson_id: Number(key),
      reading_completed: lp.reading,
      listening_completed: lp.listening,
      speaking_completed: lp.speaking,
      lesson_completed: lp.completed,
      quiz_score: lp.quizBest,
      completed_at: lp.completedAt,
      updated_at: now,
    }));
  if (lessonRows.length) {
    const { error } = await client.from('user_progress').upsert(lessonRows, { onConflict: 'user_id,lesson_id' });
    if (error) throw error;
  }

  // 2. New quiz attempts (append-only)
  const prevIds = new Set(prev.attempts.map((a) => a.id));
  const newAttempts = next.attempts.filter((a) => !prevIds.has(a.id) && !a.id.startsWith('r'));
  if (newAttempts.length) {
    const rows = newAttempts.map((a: QuizAttempt) => ({
      user_id: userId,
      lesson_id: a.day,
      score: a.score,
      total_questions: a.total,
      answers: { clientId: a.id, wrong: a.wrong },
    }));
    const { error } = await client.from('quiz_attempts').insert(rows);
    if (error) throw error;
  }

  // 3. Bookmarks: add new, remove deleted
  const prevWords = new Set(prev.bookmarks.map((b) => b.korean));
  const nextWords = new Set(next.bookmarks.map((b) => b.korean));
  const added = next.bookmarks.filter((b) => !prevWords.has(b.korean));
  const removed = [...prevWords].filter((w) => !nextWords.has(w));
  if (added.length) {
    const rows = added.map((b: Vocab) => ({
      user_id: userId,
      korean_word: b.korean,
      romanization: b.romanization,
      bangla_meaning: b.bangla,
      english_meaning: b.english,
    }));
    const { error } = await client.from('vocabulary_bookmarks').upsert(rows, { onConflict: 'user_id,korean_word' });
    if (error) throw error;
  }
  if (removed.length) {
    const { error } = await client.from('vocabulary_bookmarks').delete().eq('user_id', userId).in('korean_word', removed);
    if (error) throw error;
  }

  // 4. Daily activity rows that changed
  const dailyRows = Object.entries(next.daily)
    .filter(([key, d]) => JSON.stringify(prev.daily[key] ?? null) !== JSON.stringify(d))
    .map(([key, d]) => ({
      user_id: userId,
      activity_date: key,
      minutes_studied: d.minutes,
      xp_earned: d.xp,
    }));
  if (dailyRows.length) {
    const { error } = await client.from('daily_activity').upsert(dailyRows, { onConflict: 'user_id,activity_date' });
    if (error) throw error;
  }

  // 5. Optional smart-revision rows (requires migration 0010).
  if (smartSyncSupported !== false) {
    try {
      const prevReviews = prev.reviews ?? {};
      const nextReviews = next.reviews ?? {};
      const reviewRows = Object.entries(nextReviews)
        .filter(([korean, card]) => JSON.stringify(prevReviews[korean] ?? null) !== JSON.stringify(card))
        .map(([korean, card]: [string, ReviewCard]) => ({
          user_id: userId,
          korean_word: korean,
          due_date: card.due,
          interval_days: card.interval,
          ease: card.ease,
          reps: card.reps,
          lapses: card.lapses,
          last_reviewed: card.lastReviewed,
          updated_at: now,
        }));

      const prevSkills = prev.skills ?? {};
      const nextSkills = next.skills ?? {};
      const skillRows = Object.entries(nextSkills)
        .filter(([type, stat]) => JSON.stringify(prevSkills[type] ?? null) !== JSON.stringify(stat))
        .map(([type, stat]: [string, SkillStat]) => ({
          user_id: userId,
          skill: type,
          correct: stat.correct,
          total: stat.total,
          updated_at: now,
        }));

      const prevChallenges = prev.challenges ?? {};
      const nextChallenges = next.challenges ?? {};
      const challengeRows = Object.entries(nextChallenges)
        .filter(([date, record]) => JSON.stringify(prevChallenges[date] ?? null) !== JSON.stringify(record))
        .map(([date, record]: [string, ChallengeRecord]) => ({
          user_id: userId,
          challenge_date: date,
          score: record.score,
          total: record.total,
          completed_at: record.completedAt,
          updated_at: now,
        }));

      if (reviewRows.length) {
        const { error } = await client.from('review_cards').upsert(reviewRows, { onConflict: 'user_id,korean_word' });
        if (error) throw error;
      }
      if (skillRows.length) {
        const { error } = await client.from('skill_stats').upsert(skillRows, { onConflict: 'user_id,skill' });
        if (error) throw error;
      }
      if (challengeRows.length) {
        const { error } = await client.from('daily_challenges').upsert(challengeRows, { onConflict: 'user_id,challenge_date' });
        if (error) throw error;
      }
      if (reviewRows.length || skillRows.length || challengeRows.length) smartSyncSupported = true;
    } catch (error) {
      if (isMissingTable(error)) smartSyncSupported = false;
      else throw error;
    }
  }

  // 6. Optional Day 61+ session rows (requires migration 0012). On sign-in
  // prev is the remote state and next is the local+remote merge, so existing
  // device-local records upload here; completing a session pushes its row
  // through the same diff.
  if (day61SyncSupported !== false) {
    try {
      const prevDay61 = prev.day61 ?? {};
      const nextDay61 = next.day61 ?? {};
      const day61Rows = Object.entries(nextDay61)
        .filter(([date, record]) => JSON.stringify(prevDay61[date] ?? null) !== JSON.stringify(record))
        .map(([date, record]: [string, ChallengeRecord]) => ({
          user_id: userId,
          session_date: date,
          score: record.score,
          total: record.total,
          completed_at: record.completedAt,
          updated_at: now,
        }));

      if (day61Rows.length) {
        const { error } = await client
          .from('day61_sessions')
          .upsert(day61Rows, { onConflict: 'user_id,session_date' });
        if (error) throw error;
        day61SyncSupported = true;
      }
    } catch (error) {
      if (isMissingTable(error)) day61SyncSupported = false;
      else throw error;
    }
  }
}
