import type { LessonData, QuizQuestion, Vocab } from '../../types';
import { MODULE1 } from './module1';
import { MODULE2 } from './module2';
import { MODULE3 } from './module3';
import { MODULE4 } from './module4';
import { MODULE5 } from './module5';
import { MODULE6 } from './module6';
import { MODULE7 } from './module7';
import { MODULE8 } from './module8';

// The 60-day course has 8 modules. Only lessons that are fully written are listed in LESSONS.
// Day ranges follow the `module` field on each lesson, which is the source of truth.
export const MODULES = [
  { number: 1, title: 'Hangul Mastery', days: [1, 7] as const },
  { number: 2, title: 'Essential Vocabulary', days: [8, 14] as const },
  { number: 3, title: 'Grammar Foundation', days: [15, 21] as const },
  { number: 4, title: 'Everyday Communication', days: [22, 28] as const },
  { number: 5, title: 'Verbs and Tenses', days: [29, 35] as const },
  { number: 6, title: 'Real Life in Korea', days: [36, 42] as const },
  { number: 7, title: 'Listening and Speaking', days: [43, 49] as const },
  { number: 8, title: 'TOPIK I Foundation and Graduation', days: [50, 60] as const },
];

export const LESSONS: LessonData[] = [...MODULE1, ...MODULE2, ...MODULE3, ...MODULE4, ...MODULE5, ...MODULE6, ...MODULE7, ...MODULE8];

export const PASS_PERCENT = 70;

export function getLesson(day: number): LessonData | null {
  return LESSONS.find((l) => l.day === day) ?? null;
}

export function findVocab(korean: string): Vocab | null {
  for (const l of LESSONS) {
    const hit = l.vocabulary.find((v) => v.korean === korean);
    if (hit) return hit;
  }
  return null;
}

/**
 * Builds the final exam: 30 multiple-choice questions sampled from the vocabulary of all lessons.
 * Each question is about one word (meaning or romanization). Words are unique by Korean form.
 */
// Questions per module, in MODULES order (8 modules, 30 questions in total).
const FINAL_COUNTS = [4, 4, 4, 4, 4, 4, 3, 3];

export function buildFinalExam(): QuizQuestion[] {
  // Distractors come from every unique word in the course.
  const seen = new Set<string>();
  const all: Vocab[] = [];
  for (const l of LESSONS) {
    for (const v of l.vocabulary) {
      if (!seen.has(v.korean)) {
        seen.add(v.korean);
        all.push(v);
      }
    }
  }

  // Questions are sampled evenly from each module's unique words, so no module dominates and no word repeats.
  const used = new Set<string>();
  const picked: Vocab[] = [];
  MODULES.forEach((m, mi) => {
    const pool: Vocab[] = [];
    const poolSeen = new Set<string>();
    for (const l of LESSONS) {
      if (l.module !== m.number) continue;
      for (const v of l.vocabulary) {
        if (used.has(v.korean) || poolSeen.has(v.korean)) continue;
        poolSeen.add(v.korean);
        pool.push(v);
      }
    }
    const want = FINAL_COUNTS[mi] ?? 0;
    const step = pool.length / Math.max(want, 1);
    const count = Math.min(want, pool.length);
    for (let k = 0; k < count; k++) {
      // step >= 1 whenever count === want, so the indexes are distinct.
      const item = pool[count === want ? Math.floor(k * step) : k];
      used.add(item.korean);
      picked.push(item);
    }
  });
  return picked.map((item, i) => {
    const askMeaning = i % 2 === 0;
    const correct = askMeaning ? item.english : item.romanization;
    const pool = all.filter((x) => x.korean !== item.korean).map((x) => (askMeaning ? x.english : x.romanization));
    const options = arrange(correct, pool, i * 7 + 3);
    return {
      id: `final-q-${i}`,
      kind: 'mcq' as const,
      prompt: askMeaning ? `What does "${item.korean}" mean?` : `How is "${item.korean}" pronounced (romanized)?`,
      promptBn: askMeaning ? `“${item.korean}” শব্দের অর্থ কী?` : `“${item.korean}” কীভাবে উচ্চারণ করা হয় (রোমানাইজেশন)?`,
      options,
      answer: options.indexOf(correct),
      wordKorean: item.korean,
    };
  });
}

// Puts `correct` at `slot` (0–3) and fills the rest with three distractors taken from `pool`.
function arrange(correct: string, pool: string[], seed: number): string[] {
  const distractors: string[] = [];
  for (let k = 0; distractors.length < 3 && k < pool.length; k++) {
    const candidate = pool[(seed + k) % pool.length];
    if (candidate !== correct && !distractors.includes(candidate)) distractors.push(candidate);
  }
  const slot = seed % 4;
  const out = [...distractors];
  out.splice(slot, 0, correct);
  return out;
}

/**
 * Builds the daily test for a lesson:
 *  - 10 multiple-choice questions (meaning / romanization) from the lesson vocabulary
 *  - 5 listening questions (hear the Korean word, choose it)
 * Speaking challenge is taken from lesson.challenge.
 */
export function buildQuiz(lesson: LessonData): QuizQuestion[] {
  const v = lesson.vocabulary;
  const questions: QuizQuestion[] = [];

  v.forEach((item, i) => {
    const askMeaning = i % 2 === 0;
    const correct = askMeaning ? item.english : item.romanization;
    const pool = v.filter((_, j) => j !== i).map((x) => (askMeaning ? x.english : x.romanization));
    const options = arrange(correct, pool, i);
    questions.push({
      id: `mcq-${lesson.day}-${i}`,
      kind: 'mcq',
      prompt: askMeaning
        ? `What does "${item.korean}" mean?`
        : `How is "${item.korean}" pronounced (romanized)?`,
      promptBn: askMeaning
        ? `“${item.korean}” শব্দের অর্থ কী?`
        : `“${item.korean}” কীভাবে উচ্চারণ করা হয় (রোমানাইজেশন)?`,
      options,
      answer: options.indexOf(correct),
      wordKorean: item.korean,
    });
  });

  [0, 2, 4, 6, 8].forEach((i, k) => {
    const item = v[i];
    const pool = v.filter((_, j) => j !== i).map((x) => x.korean);
    const options = arrange(item.korean, pool, k + 1);
    questions.push({
      id: `listen-${lesson.day}-${i}`,
      kind: 'listening',
      prompt: '🔊 Listen and choose the Korean word you hear.',
      promptBn: '🔊 শুনে সঠিক কোরিয়ান শব্দ বাছাই করুন।',
      speak: item.korean,
      options,
      answer: options.indexOf(item.korean),
      wordKorean: item.korean,
    });
  });

  return questions;
}
