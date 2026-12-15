import type { LessonData } from '../types';
import type { SurvivalScenario } from '../data/survival';
import { normalizeKorean, type SpeechFeedback } from '../utils/speechFeedback';
import { shuffle } from './listeningDrill';

export { shuffle };

export type SpeakingSource = 'all' | 'lessons' | 'survival';

export interface SpeakingItem {
  id: string;
  korean: string;
  /** Only survival content carries romanisation; lesson sentences do not. */
  romanization?: string;
  english: string;
  bangla?: string;
  kind: 'lesson' | 'survival';
  /** Lesson items: course day and module. Survival items: scenario title. */
  day?: number;
  module?: number;
  scenarioTitle?: string;
}

export interface SpeakingFilter {
  source: SpeakingSource;
  /** Lesson module number, or null for every module. Survival items are unaffected. */
  module: number | null;
}

/**
 * Builds the shadowing pool from content that already exists in the course:
 * lesson example sentences and dialogue lines, plus survival phrases and
 * dialogue lines. Nothing is invented. Identical Korean lines (a dialogue
 * line often repeats an example) appear once, keeping the first source.
 */
export function buildSpeakingPool(
  lessons: readonly LessonData[],
  scenarios: readonly SurvivalScenario[],
  filter: SpeakingFilter,
): SpeakingItem[] {
  const items: SpeakingItem[] = [];
  const seen = new Set<string>();
  const add = (item: SpeakingItem) => {
    const key = normalizeKorean(item.korean);
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push(item);
  };

  if (filter.source !== 'survival') {
    for (const lesson of lessons) {
      if (filter.module !== null && lesson.module !== filter.module) continue;
      (lesson.examples ?? []).forEach((example, i) => {
        add({
          id: `lesson-${lesson.day}-example-${i}`,
          korean: example.korean,
          english: example.english,
          bangla: example.bangla,
          kind: 'lesson',
          day: lesson.day,
          module: lesson.module,
        });
      });
      lesson.dialogue.forEach((line, i) => {
        add({
          id: `lesson-${lesson.day}-dialogue-${i}`,
          korean: line.korean,
          english: line.english,
          bangla: line.bangla,
          kind: 'lesson',
          day: lesson.day,
          module: lesson.module,
        });
      });
    }
  }

  if (filter.source !== 'lessons') {
    for (const scenario of scenarios) {
      scenario.phrases.forEach((phrase, i) => {
        add({
          id: `survival-${scenario.id}-phrase-${i}`,
          korean: phrase.korean,
          romanization: phrase.romanization,
          english: phrase.english,
          bangla: phrase.bangla,
          kind: 'survival',
          scenarioTitle: scenario.titleEn,
        });
      });
      scenario.dialogue.forEach((line, i) => {
        add({
          id: `survival-${scenario.id}-dialogue-${i}`,
          korean: line.korean,
          romanization: line.romanization,
          english: line.english,
          bangla: line.bangla,
          kind: 'survival',
          scenarioTitle: scenario.titleEn,
        });
      });
    }
  }

  return items;
}

/** A recognition attempt passes when the browser heard a match or a close line. */
export function isPassingFeedback(feedback: SpeechFeedback): boolean {
  return feedback.level === 'match' || feedback.level === 'close';
}

export interface SpeakingSession {
  /** itemId -> attempts and whether it has passed at least once. */
  results: Record<string, { attempts: number; passed: boolean }>;
}

export const emptySpeakingSession: SpeakingSession = { results: {} };

/** Records one attempt (recognition or self-rating). Pure: returns a new session. */
export function recordSpeakingAttempt(
  session: SpeakingSession,
  itemId: string,
  passed: boolean,
): SpeakingSession {
  const previous = session.results[itemId];
  return {
    results: {
      ...session.results,
      [itemId]: {
        attempts: (previous?.attempts ?? 0) + 1,
        passed: (previous?.passed ?? false) || passed,
      },
    },
  };
}

export function speakingSessionSummary(session: SpeakingSession): {
  attempted: number;
  passed: number;
  attempts: number;
} {
  const entries = Object.values(session.results);
  return {
    attempted: entries.length,
    passed: entries.filter((entry) => entry.passed).length,
    attempts: entries.reduce((sum, entry) => sum + entry.attempts, 0),
  };
}
