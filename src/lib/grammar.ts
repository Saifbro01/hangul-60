// Grammar reference data, collected from the lessons themselves.
//
// Every lesson already carries one grammar point (its title plus the
// English/Bangla explanation and example sentences), so the reference is a
// searchable index over that existing content — nothing here is new Korean.

import type { LessonData } from '../types';
import { LESSONS, MODULES } from '../data/lessons';
import { banglaFor } from '../data/lessonBangla';

export interface GrammarExample {
  korean: string;
  english: string;
  bangla: string;
}

export interface GrammarEntry {
  day: number;
  module: number;
  moduleTitle: string;
  /** Lesson title, which names the grammar pattern (e.g. "은/는 (topic particles)"). */
  title: string;
  titleBn?: string;
  explainEn: string;
  explainBn: string;
  examples: GrammarExample[];
}

function moduleTitle(module: number): string {
  return MODULES.find((item) => item.number === module)?.title ?? `Module ${module}`;
}

/**
 * One entry per lesson that has an explanation. Lessons without example
 * sentences (the early Hangul days) fall back to their dialogue lines, so
 * every entry still shows the pattern in use.
 */
export function collectGrammar(lessons: LessonData[] = LESSONS): GrammarEntry[] {
  return lessons
    .filter((lesson) => lesson.explainEn.trim() || lesson.explainBn.trim())
    .map((lesson) => ({
      day: lesson.day,
      module: lesson.module,
      moduleTitle: moduleTitle(lesson.module),
      title: lesson.title,
      titleBn: lesson.titleBn ?? banglaFor(lesson.day)?.title,
      explainEn: lesson.explainEn,
      explainBn: lesson.explainBn,
      examples: lesson.examples?.length
        ? lesson.examples.map((example) => ({ ...example }))
        : lesson.dialogue.map((line) => ({
            korean: line.korean,
            english: line.english,
            bangla: line.bangla ?? line.english,
          })),
    }))
    .sort((a, b) => a.day - b.day);
}

export const GRAMMAR_ENTRIES: GrammarEntry[] = collectGrammar();

function haystack(entry: GrammarEntry): string {
  return [
    entry.title,
    entry.titleBn ?? '',
    entry.explainEn,
    entry.explainBn,
    entry.moduleTitle,
    `day ${entry.day}`,
    `module ${entry.module}`,
    ...entry.examples.flatMap((example) => [example.korean, example.english, example.bangla]),
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * Filter by module (0 = all) and a free-text query. Every whitespace-separated
 * term must appear somewhere in the entry (Korean pattern, English or Bangla
 * explanation, or an example), so "은 topic" and "টপিক" both narrow sensibly.
 */
export function searchGrammar(
  entries: GrammarEntry[],
  query: string,
  module = 0,
): GrammarEntry[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (module !== 0 && entry.module !== module) return false;
    if (!terms.length) return true;
    const text = haystack(entry);
    return terms.every((term) => text.includes(term));
  });
}
