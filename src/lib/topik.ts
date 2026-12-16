import type { LessonData, Vocab } from '../types';
import type { SurvivalScenario } from '../data/survival';
import { mulberry32, shuffle, vocabPool } from './games';

/**
 * TOPIK I mock exam — pure logic only (generation, scoring, timer maths),
 * so it can be unit-tested without a DOM.
 *
 * Every question is generated from content that already exists in the
 * course: lesson vocabulary, example/dialogue sentences and survival
 * phrases. Nothing Korean is invented here; only the exam framing is new.
 * Generation is seeded, so the same seed always produces the same paper.
 */

export type TopikQuestionType = 'listening' | 'vocabulary' | 'grammar' | 'reading';

export const TOPIK_TYPES: TopikQuestionType[] = ['listening', 'vocabulary', 'grammar', 'reading'];

export interface TopikPreset {
  id: 'mini' | 'standard' | 'full';
  questions: number;
  minutes: number;
}

/** Configurable paper lengths. Roughly 75 seconds per question, TOPIK-paced. */
export const TOPIK_PRESETS: TopikPreset[] = [
  { id: 'mini', questions: 10, minutes: 12 },
  { id: 'standard', questions: 20, minutes: 25 },
  { id: 'full', questions: 40, minutes: 50 },
];

export function topikPreset(id: string): TopikPreset {
  return TOPIK_PRESETS.find((p) => p.id === id) ?? TOPIK_PRESETS[1];
}

export interface TopikQuestion {
  id: string;
  type: TopikQuestionType;
  promptEn: string;
  promptBn: string;
  /** Korean passage/sentence shown for reading & grammar questions. */
  passage?: string;
  /** Korean text read aloud (TTS) for listening questions; never shown. */
  speak?: string;
  optionsEn: string[];
  optionsBn: string[];
  answer: number;
  explanationEn: string;
  explanationBn: string;
  /** Lesson the content came from, or 0 for survival phrases. */
  lessonDay: number;
}

interface Sentence {
  korean: string;
  english: string;
  bangla: string;
  lessonDay: number;
  titleEn: string;
  titleBn: string;
}

const HANGUL = /[\u3130-\u318f\uac00-\ud7a3]/;

function sentencePool(
  lessons: readonly LessonData[],
  survival: readonly SurvivalScenario[],
): Sentence[] {
  const seen = new Set<string>();
  const pool: Sentence[] = [];
  const add = (s: Sentence) => {
    const words = s.korean.trim().split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 10) return;
    if (!HANGUL.test(s.korean) || seen.has(s.korean)) return;
    if (!s.english || !s.bangla) return;
    seen.add(s.korean);
    pool.push(s);
  };
  for (const lesson of lessons) {
    const titleBn = lesson.titleBn ?? lesson.title;
    for (const e of lesson.examples ?? []) {
      add({ korean: e.korean, english: e.english, bangla: e.bangla, lessonDay: lesson.day, titleEn: lesson.title, titleBn });
    }
    for (const line of lesson.dialogue) {
      add({
        korean: line.korean,
        english: line.english,
        bangla: line.bangla ?? '',
        lessonDay: lesson.day,
        titleEn: lesson.title,
        titleBn,
      });
    }
  }
  for (const scenario of survival) {
    for (const phrase of scenario.phrases) {
      add({
        korean: phrase.korean,
        english: phrase.english,
        bangla: phrase.bangla,
        lessonDay: 0,
        titleEn: scenario.titleEn,
        titleBn: scenario.titleEn,
      });
    }
  }
  return pool;
}

/** How many questions of each type a paper of `count` contains. */
export function topikTypeCounts(count: number): Record<TopikQuestionType, number> {
  const base = Math.floor(count / TOPIK_TYPES.length);
  const counts = Object.fromEntries(TOPIK_TYPES.map((t) => [t, base])) as Record<
    TopikQuestionType,
    number
  >;
  // Remainder goes to listening/reading first, like the real paper's weight.
  const order: TopikQuestionType[] = ['listening', 'reading', 'vocabulary', 'grammar'];
  for (let i = 0; i < count - base * TOPIK_TYPES.length; i += 1) counts[order[i]] += 1;
  return counts;
}

/**
 * Build a TOPIK-I-style paper: a listening section first, then vocabulary,
 * grammar (cloze) and reading — the real exam's shape. Targets never
 * repeat inside one paper; distractors never share the correct meaning.
 */
export function buildTopikPaper(
  lessons: readonly LessonData[],
  survival: readonly SurvivalScenario[],
  seed: number,
  count: number,
): TopikQuestion[] {
  const vocab = vocabPool(lessons);
  const sentences = sentencePool(lessons, survival);
  if (vocab.length < 8 || sentences.length < 8 || count < 1) return [];

  const rng = mulberry32(seed);
  const usedWords = new Set<string>();
  const usedSentences = new Set<string>();
  const wordDeck = shuffle(vocab, rng);
  const sentenceDeck = shuffle(sentences, rng);
  let wordCursor = 0;
  let sentenceCursor = 0;

  const nextWord = (): { vocab: Vocab; lessonDay: number } | null => {
    while (wordCursor < wordDeck.length) {
      const entry = wordDeck[wordCursor];
      wordCursor += 1;
      if (!usedWords.has(entry.vocab.korean)) {
        usedWords.add(entry.vocab.korean);
        return entry;
      }
    }
    return null;
  };
  const nextSentence = (): Sentence | null => {
    while (sentenceCursor < sentenceDeck.length) {
      const s = sentenceDeck[sentenceCursor];
      sentenceCursor += 1;
      if (!usedSentences.has(s.korean)) {
        usedSentences.add(s.korean);
        return s;
      }
    }
    return null;
  };

  /** Four options with parallel EN/BN labels; exactly one correct. */
  const options = (
    correctEn: string,
    correctBn: string,
    pool: readonly { en: string; bn: string }[],
  ): { optionsEn: string[]; optionsBn: string[]; answer: number } | null => {
    const seenEn = new Set([correctEn.trim().toLowerCase()]);
    const seenBn = new Set([correctBn.trim()]);
    const distractors: { en: string; bn: string }[] = [];
    for (const item of shuffle(pool, rng)) {
      const en = item.en.trim().toLowerCase();
      const bn = item.bn.trim();
      if (!en || !bn || seenEn.has(en) || seenBn.has(bn)) continue;
      seenEn.add(en);
      seenBn.add(bn);
      distractors.push(item);
      if (distractors.length === 3) break;
    }
    if (distractors.length < 3) return null;
    const all = shuffle([{ en: correctEn, bn: correctBn }, ...distractors], rng);
    return {
      optionsEn: all.map((o) => o.en),
      optionsBn: all.map((o) => o.bn),
      answer: all.findIndex((o) => o.en === correctEn && o.bn === correctBn),
    };
  };

  const meaningPool = vocab.map((v) => ({ en: v.vocab.english, bn: v.vocab.bangla }));
  const koreanWordPool = vocab.map((v) => ({ en: v.vocab.korean, bn: v.vocab.korean }));
  const koreanSentencePool = sentences.map((s) => ({ en: s.korean, bn: s.korean }));
  const sentenceMeaningPool = sentences.map((s) => ({ en: s.english, bn: s.bangla }));

  let serial = 0;
  const id = (type: TopikQuestionType) => `topik-${seed}-${serial++}-${type}`;

  const vocabularyQ = (): TopikQuestion | null => {
    const entry = nextWord();
    if (!entry) return null;
    const { vocab: word, lessonDay } = entry;
    // Alternate direction: Korean → meaning, and meaning → Korean.
    if (rng() < 0.5) {
      const opts = options(word.english, word.bangla, meaningPool);
      if (!opts) return null;
      return {
        id: id('vocabulary'),
        type: 'vocabulary',
        promptEn: `What does “${word.korean}” mean?`,
        promptBn: `“${word.korean}” শব্দের অর্থ কী?`,
        ...opts,
        explanationEn: `${word.korean} (${word.romanization}) means “${word.english}”.`,
        explanationBn: `${word.korean} (${word.romanization}) অর্থ “${word.bangla}”।`,
        lessonDay,
      };
    }
    const opts = options(word.korean, word.korean, koreanWordPool);
    if (!opts) return null;
    return {
      id: id('vocabulary'),
      type: 'vocabulary',
      promptEn: `Which Korean word means “${word.english}”?`,
      promptBn: `“${word.bangla}” এর কোরিয়ান শব্দ কোনটি?`,
      ...opts,
      explanationEn: `“${word.english}” is ${word.korean} (${word.romanization}).`,
      explanationBn: `“${word.bangla}” হলো ${word.korean} (${word.romanization})।`,
      lessonDay,
    };
  };

  const listeningQ = (): TopikQuestion | null => {
    // Half word-level, half sentence-level listening.
    if (rng() < 0.5) {
      const entry = nextWord();
      if (!entry) return null;
      const { vocab: word, lessonDay } = entry;
      const opts = options(word.korean, word.korean, koreanWordPool);
      if (!opts) return null;
      return {
        id: id('listening'),
        type: 'listening',
        promptEn: 'Listen and choose the Korean word you hear.',
        promptBn: 'শুনে সঠিক কোরিয়ান শব্দটি বেছে নিন।',
        speak: word.korean,
        ...opts,
        explanationEn: `The audio says ${word.korean} (${word.romanization}) — “${word.english}”.`,
        explanationBn: `অডিওতে বলা হয়েছে ${word.korean} (${word.romanization}) — “${word.bangla}”।`,
        lessonDay,
      };
    }
    const sentence = nextSentence();
    if (!sentence) return null;
    const opts = options(sentence.korean, sentence.korean, koreanSentencePool);
    if (!opts) return null;
    return {
      id: id('listening'),
      type: 'listening',
      promptEn: 'Listen and choose the sentence you hear.',
      promptBn: 'শুনে সঠিক বাক্যটি বেছে নিন।',
      speak: sentence.korean,
      ...opts,
      explanationEn: `The audio says: ${sentence.korean} — “${sentence.english}”.`,
      explanationBn: `অডিওতে বলা হয়েছে: ${sentence.korean} — “${sentence.bangla}”।`,
      lessonDay: sentence.lessonDay,
    };
  };

  const grammarQ = (): TopikQuestion | null => {
    // Cloze: blank a course word inside a real sentence. The lesson title
    // names the grammar pattern, so the review points back at the pattern.
    for (let attempt = 0; attempt < sentenceDeck.length; attempt += 1) {
      const sentence = nextSentence();
      if (!sentence) return null;
      const hit = vocab.find(
        (v) => v.vocab.korean.length >= 2 && sentence.korean.includes(v.vocab.korean),
      );
      if (!hit) continue;
      usedWords.add(hit.vocab.korean);
      const opts = options(hit.vocab.korean, hit.vocab.korean, koreanWordPool);
      if (!opts) return null;
      return {
        id: id('grammar'),
        type: 'grammar',
        promptEn: 'Choose the word that best completes the sentence.',
        promptBn: 'বাক্যটি সম্পূর্ণ করতে সঠিক শব্দটি বেছে নিন।',
        passage: sentence.korean.replace(hit.vocab.korean, '___'),
        ...opts,
        explanationEn: `${hit.vocab.korean} (${hit.vocab.romanization}) means “${hit.vocab.english}”. Full sentence: ${sentence.korean} — “${sentence.english}” (pattern: ${sentence.titleEn}).`,
        explanationBn: `${hit.vocab.korean} (${hit.vocab.romanization}) অর্থ “${hit.vocab.bangla}”। পূর্ণ বাক্য: ${sentence.korean} — “${sentence.bangla}” (প্যাটার্ন: ${sentence.titleBn})।`,
        lessonDay: sentence.lessonDay,
      };
    }
    return null;
  };

  const readingQ = (): TopikQuestion | null => {
    const sentence = nextSentence();
    if (!sentence) return null;
    const opts = options(sentence.english, sentence.bangla, sentenceMeaningPool);
    if (!opts) return null;
    return {
      id: id('reading'),
      type: 'reading',
      promptEn: 'Read the sentence. What does it mean?',
      promptBn: 'বাক্যটি পড়ুন। এর অর্থ কী?',
      passage: sentence.korean,
      ...opts,
      explanationEn: `${sentence.korean} means “${sentence.english}”.`,
      explanationBn: `${sentence.korean} অর্থ “${sentence.bangla}”।`,
      lessonDay: sentence.lessonDay,
    };
  };

  const builders: Record<TopikQuestionType, () => TopikQuestion | null> = {
    listening: listeningQ,
    vocabulary: vocabularyQ,
    grammar: grammarQ,
    reading: readingQ,
  };

  const counts = topikTypeCounts(count);
  const paper: TopikQuestion[] = [];
  for (const type of TOPIK_TYPES) {
    for (let i = 0; i < counts[type]; i += 1) {
      const q = builders[type]() ?? vocabularyQ();
      if (q) paper.push(q);
    }
  }
  // Top up if any builder ran dry, so the paper is always the chosen length.
  while (paper.length < count) {
    const q = vocabularyQ() ?? readingQ() ?? listeningQ();
    if (!q) break;
    paper.push(q);
  }
  return paper.slice(0, count);
}

// ---------------------------------------------------------------------------
// Scoring + timer
// ---------------------------------------------------------------------------

export interface TopikTypeScore {
  type: TopikQuestionType;
  correct: number;
  total: number;
  percent: number;
}

export interface TopikResult {
  correct: number;
  total: number;
  answered: number;
  percent: number;
  byType: TopikTypeScore[];
  xp: number;
  band: 'excellent' | 'good' | 'keep-practising';
}

/** XP for a finished mock, capped like the other practice games. */
export function topikXp(correct: number): number {
  return Math.min(50, Math.max(0, Math.round(correct * 1.5)));
}

export function scoreTopik(
  questions: readonly TopikQuestion[],
  answers: readonly (number | null)[],
): TopikResult {
  const byType: TopikTypeScore[] = TOPIK_TYPES.map((type) => {
    const inType = questions
      .map((q, i) => ({ q, picked: answers[i] ?? null }))
      .filter(({ q }) => q.type === type);
    const correct = inType.filter(({ q, picked }) => picked === q.answer).length;
    return {
      type,
      correct,
      total: inType.length,
      percent: inType.length ? Math.round((correct / inType.length) * 100) : 0,
    };
  }).filter((row) => row.total > 0);

  const correct = questions.filter((q, i) => answers[i] === q.answer).length;
  const answered = answers.filter((a) => a !== null && a !== undefined).length;
  const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  return {
    correct,
    total: questions.length,
    answered,
    percent,
    byType,
    xp: topikXp(correct),
    band: percent >= 80 ? 'excellent' : percent >= 50 ? 'good' : 'keep-practising',
  };
}

/** Whole seconds left on the clock; never negative. */
export function remainingSeconds(durationSeconds: number, startedAtMs: number, nowMs: number): number {
  const elapsed = Math.floor((nowMs - startedAtMs) / 1000);
  return Math.max(0, durationSeconds - elapsed);
}

export function isExpired(durationSeconds: number, startedAtMs: number, nowMs: number): boolean {
  return remainingSeconds(durationSeconds, startedAtMs, nowMs) <= 0;
}

/** mm:ss for the countdown (minutes can exceed 59 on long papers). */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
