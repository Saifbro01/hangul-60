import type { LessonData, QuizQuestion, Vocab } from '../../types';
import { MODULE1 } from './module1';

// Course catalogue. Only real, finished lessons are listed here.
// Modules 2–6 are shown in the app as "coming in a later build" until their content is written.
export const MODULES = [
  { number: 1, title: 'Hangul Fundamentals', days: [1, 10] as const },
  { number: 2, title: 'Basic Vocabulary and Sentences', days: [11, 20] as const },
  { number: 3, title: 'Everyday Conversations', days: [21, 30] as const },
  { number: 4, title: 'Practical Grammar', days: [31, 40] as const },
  { number: 5, title: 'Real-life Listening', days: [41, 50] as const },
  { number: 6, title: 'Speaking and Communication', days: [51, 60] as const },
];

export const LESSONS: LessonData[] = [...MODULE1];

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
      speak: item.korean,
      options,
      answer: options.indexOf(item.korean),
      wordKorean: item.korean,
    });
  });

  return questions;
}
