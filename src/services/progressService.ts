// Supabase sync for progress. Every query is filtered by the logged-in user's id,
// and RLS on the server enforces the same rule.
import { supabase } from '../lib/supabase';
import type { LessonProgress, ProgressState, QuizAttempt, Vocab } from '../types';
import { emptyState, withCompletion } from '../utils/progressState';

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

  return state;
}

/** Deletes all of this student's progress rows. RLS also restricts this to the caller's own rows. */
export async function deleteRemoteProgress(userId: string): Promise<void> {
  const client = db();
  for (const table of ['user_progress', 'quiz_attempts', 'vocabulary_bookmarks', 'speaking_attempts', 'daily_activity']) {
    const { error } = await client.from(table).delete().eq('user_id', userId);
    if (error) throw error;
  }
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
}
