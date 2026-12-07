import type { LessonData, ProgressState, Vocab } from '../types';
import { LESSONS, MODULES, PASS_PERCENT } from '../data/lessons';
import type {
  CheckpointScore,
  EngineCheckpoint,
  EngineStage,
  EngineUnit,
  Exercise,
  FillBlankExercise,
  ListeningExercise,
  McqExercise,
  TranslationExercise,
  TypingExercise,
} from './types';

export { PASS_PERCENT };

/** Four broad stages built on top of the existing eight modules. Lesson days never change. */
export const STAGES: EngineStage[] = [
  {
    id: 'foundation',
    title: 'Foundation',
    korean: '기초',
    description: 'Hangul, first words and the sentence patterns you need every day.',
    modules: [1, 2],
  },
  {
    id: 'building',
    title: 'Building Blocks',
    korean: '문법',
    description: 'Grammar patterns, polite endings and everyday conversation.',
    modules: [3, 4],
  },
  {
    id: 'communication',
    title: 'Communication',
    korean: '회화',
    description: 'Verbs, tenses, real-life situations and longer exchanges.',
    modules: [5, 6],
  },
  {
    id: 'mastery',
    title: 'Mastery & TOPIK',
    korean: '완성',
    description: 'Listening, speaking, TOPIK I practice and the final review.',
    modules: [7, 8],
  },
];

export function stageForModule(module: number): EngineStage {
  return STAGES.find((stage) => stage.modules.includes(module)) ?? STAGES[0];
}

export const UNITS: EngineUnit[] = MODULES.map((module) => {
  const lessons = LESSONS.filter((lesson) => lesson.module === module.number);
  const checkpoint: EngineCheckpoint = {
    id: `checkpoint-${module.number}`,
    module: module.number,
    title: `Module ${module.number} checkpoint`,
    description: `A mixed check of ${module.title.toLowerCase()}. Pass mark ${PASS_PERCENT}%.`,
    lessonDays: lessons.map((lesson) => lesson.day),
  };
  return {
    id: `unit-${module.number}`,
    module: module.number,
    title: module.title,
    stageId: stageForModule(module.number).id,
    days: module.days,
    lessons,
    checkpoint,
  };
});

export function getUnit(module: number): EngineUnit | null {
  return UNITS.find((unit) => unit.module === module) ?? null;
}

export function getEngineLesson(day: number): LessonData | null {
  return LESSONS.find((lesson) => lesson.day === day) ?? null;
}

export function getNextLesson(day: number): LessonData | null {
  const index = LESSONS.findIndex((lesson) => lesson.day === day);
  return index >= 0 ? LESSONS[index + 1] ?? null : null;
}

export function getPreviousLesson(day: number): LessonData | null {
  const index = LESSONS.findIndex((lesson) => lesson.day === day);
  return index > 0 ? LESSONS[index - 1] : null;
}

export function findLessonForWord(korean: string): LessonData | null {
  return LESSONS.find((lesson) => lesson.vocabulary.some((word) => word.korean === korean)) ?? null;
}

export interface UnitProgress {
  done: number;
  total: number;
  percent: number;
  unlocked: boolean;
}

export function unitProgress(state: ProgressState, unit: EngineUnit): UnitProgress {
  const done = unit.lessons.filter((lesson) => state.lessons[String(lesson.day)]?.completed).length;
  const total = unit.lessons.length;
  return {
    done,
    total,
    percent: total > 0 ? Math.round((done / total) * 100) : 0,
    unlocked: total > 0 && done === total,
  };
}

export function stageProgress(state: ProgressState, stage: EngineStage): UnitProgress {
  const units = UNITS.filter((unit) => unit.stageId === stage.id);
  const lessons = units.flatMap((unit) => unit.lessons);
  const done = lessons.filter((lesson) => state.lessons[String(lesson.day)]?.completed).length;
  return {
    done,
    total: lessons.length,
    percent: lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0,
    unlocked: lessons.length > 0 && done === lessons.length,
  };
}

/* ------------------------------------------------------------------ */
/* Deterministic helpers                                               */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  const random = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function makeOptions(correct: string, pool: string[], seed: number): { options: string[]; answer: number } {
  const distractors = shuffled(unique(pool.filter((item) => item && item !== correct)), seed).slice(0, 3);
  const options = shuffled([correct, ...distractors], seed + 17);
  return { options, answer: options.indexOf(correct) };
}

interface Sentence {
  korean: string;
  english: string;
  bangla?: string;
}

let sentenceCache: Sentence[] | null = null;
let vocabCache: Vocab[] | null = null;

function allSentences(): Sentence[] {
  if (sentenceCache) return sentenceCache;
  const seen = new Set<string>();
  const out: Sentence[] = [];
  for (const lesson of LESSONS) {
    const lines: Sentence[] = [
      ...(lesson.examples ?? []),
      ...lesson.dialogue.map((line) => ({ korean: line.korean, english: line.english, bangla: line.bangla })),
    ];
    for (const line of lines) {
      const korean = line.korean.trim().replace(/\s+/g, ' ');
      if (!korean || !line.english || seen.has(korean)) continue;
      seen.add(korean);
      out.push({ korean, english: line.english, bangla: line.bangla });
    }
  }
  sentenceCache = out;
  return out;
}

function allVocab(): Vocab[] {
  if (vocabCache) return vocabCache;
  const seen = new Set<string>();
  const out: Vocab[] = [];
  for (const lesson of LESSONS) {
    for (const word of lesson.vocabulary) {
      if (seen.has(word.korean)) continue;
      seen.add(word.korean);
      out.push(word);
    }
  }
  vocabCache = out;
  return out;
}

function wordsOf(lesson: LessonData): string[] {
  return lesson.vocabulary.map((word) => word.korean);
}

function tokensOf(korean: string): string[] {
  return korean
    .replace(/[.!?。！？]+$/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function sentenceForLesson(lesson: LessonData, seed: number): Sentence | null {
  const candidates: Sentence[] = [
    ...(lesson.examples ?? []),
    ...lesson.dialogue.map((line) => ({ korean: line.korean, english: line.english, bangla: line.bangla })),
  ].filter((line) => {
    const count = tokensOf(line.korean).length;
    return count >= 3 && count <= 10 && Boolean(line.english);
  });
  if (!candidates.length) return null;
  return candidates[seed % candidates.length];
}

function sentencePool(min = 3, max = 12): Sentence[] {
  return allSentences().filter((line) => {
    const count = tokensOf(line.korean).length;
    return count >= min && count <= max;
  });
}

/* ------------------------------------------------------------------ */
/* Exercise builders                                                   */
/* ------------------------------------------------------------------ */

function mcqMeaning(word: Vocab, pool: string[], seed: number, id: string): McqExercise {
  const { options, answer } = makeOptions(word.english, pool, seed);
  return {
    id,
    type: 'mcq',
    prompt: `What does “${word.korean}” mean?`,
    promptBn: `“${word.korean}” শব্দের অর্থ কী?`,
    instruction: 'Choose the correct meaning.',
    instructionBn: 'সঠিক অর্থ বলুন।',
    options,
    answer,
    wordKorean: word.korean,
    explanation: {
      en: `${word.korean} (${word.romanization}) means “${word.english}”.`,
      bn: `${word.korean} (${word.romanization}) অর্থ “${word.bangla}”.`,
    },
  };
}

function mcqRomanization(word: Vocab, pool: string[], seed: number, id: string): McqExercise {
  const { options, answer } = makeOptions(word.romanization, pool, seed);
  return {
    id,
    type: 'mcq',
    prompt: `How is “${word.korean}” pronounced?`,
    promptBn: `“${word.korean}” কীভাবে উচ্চারণ করা হয় (রোমানাইজেশন)?`,
    instruction: 'Choose the correct romanization.',
    instructionBn: 'সঠিক রোমানাইজেশন বলুন।',
    options,
    answer,
    wordKorean: word.korean,
    explanation: {
      en: `${word.korean} is romanized as “${word.romanization}”.`,
      bn: `${word.korean}-এর রোমানাইজেশন “${word.romanization}”.`,
    },
  };
}

function mcqReverse(word: Vocab, pool: string[], seed: number, id: string): McqExercise {
  const { options, answer } = makeOptions(word.korean, pool, seed);
  return {
    id,
    type: 'mcq',
    prompt: `Which Korean word means “${word.english}”?`,
    promptBn: `“${word.english}” এর কোরিয়ান শব্দ কোনটি?`,
    instruction: 'Choose the correct Korean word.',
    instructionBn: 'সঠিক কোরিয়ান শব্দ বলুন।',
    options,
    answer,
    wordKorean: word.korean,
    explanation: {
      en: `“${word.english}” is ${word.korean} (${word.romanization}).`,
      bn: `“${word.english}” হলো ${word.korean} (${word.romanization}).`,
    },
  };
}

function listeningWord(word: Vocab, pool: string[], seed: number, id: string): ListeningExercise {
  const { options, answer } = makeOptions(word.korean, pool, seed);
  return {
    id,
    type: 'listening',
    prompt: 'Listen and choose the Korean word you hear.',
    promptBn: 'শুনে সঠিক কোরিয়ান শব্দ বাছাই করুন।',
    instruction: 'Play the audio, then choose one answer.',
    instructionBn: 'অডিও শুনুন, তারপর একটি উত্তর বাছাই করুন।',
    speak: word.korean,
    options,
    answer,
    wordKorean: word.korean,
    explanation: {
      en: `The audio says ${word.korean} (${word.romanization}) — “${word.english}”.`,
      bn: `অডিওতে বলা হয়েছে ${word.korean} (${word.romanization}) — “${word.bangla}”.`,
    },
  };
}

function translationWord(word: Vocab, pool: string[], seed: number, id: string): TranslationExercise {
  const { options, answer } = makeOptions(word.korean, pool, seed);
  return {
    id,
    type: 'translation',
    prompt: `Translate to Korean: “${word.english}”`,
    promptBn: `কোরিয়ানে অনুবাদ করুন: “${word.english}”`,
    instruction: 'Choose the best Korean translation.',
    instructionBn: 'সঠিক কোরিয়ান অনুবাদ বলুন।',
    options,
    answer,
    wordKorean: word.korean,
    explanation: {
      en: `“${word.english}” translates to ${word.korean} (${word.romanization}).`,
      bn: `“${word.english}”-এর কোরিয়ান হলো ${word.korean} (${word.romanization})।`,
    },
  };
}

function typingWord(word: Vocab, seed: number, id: string): TypingExercise {
  return {
    id,
    type: 'typing',
    prompt: `Type the Korean word for “${word.english}”`,
    promptBn: `“${word.english}” এর কোরিয়ান শব্দ টাইপ করুন`,
    instruction: 'Spacing and punctuation are ignored.',
    instructionBn: 'স্পেস ও বিরামধ্রয় অগ্রহণযোগ্য।',
    answer: word.korean,
    accepted: unique([word.korean, word.korean.replace(/\s+/g, '')]),
    hint: word.romanization,
    wordKorean: word.korean,
    explanation: {
      en: `The answer is ${word.korean} (${word.romanization}) — “${word.english}”.`,
      bn: `উত্তর হলো ${word.korean} (${word.romanization}) — “${word.bangla}”.`,
    },
  };
}

function fillBlankForLesson(lesson: LessonData, seed: number): FillBlankExercise | null {
  const candidates: { sentence: Sentence; word: Vocab }[] = [];
  for (const word of lesson.vocabulary) {
    for (const sentence of [
      ...(lesson.examples ?? []),
      ...lesson.dialogue.map((line) => ({ korean: line.korean, english: line.english, bangla: line.bangla })),
    ]) {
      if (sentence.korean.includes(word.korean)) candidates.push({ sentence, word });
    }
  }
  if (!candidates.length) return null;
  const { sentence, word } = candidates[seed % candidates.length];
  const { options, answer } = makeOptions(word.korean, wordsOf(lesson), seed + 5);
  return {
    id: `d${lesson.day}-fill-${word.korean}`,
    type: 'fill-blank',
    prompt: 'Complete the sentence with the missing word.',
    promptBn: 'বাক্যটিতে মিসিং শব্দটা পূরণ করুন।',
    instruction: 'Choose the word that fits the blank.',
    instructionBn: 'সঠিক শব্দ বাছাই করুন।',
    sentence: sentence.korean.replace(word.korean, '___'),
    options,
    answer,
    wordKorean: word.korean,
    explanation: {
      en: `${word.korean} (${word.romanization}) means “${word.english}”. The full sentence: ${sentence.korean}`,
      bn: `${word.korean} (${word.romanization}) অর্থ “${word.bangla}”. পূর্ণ বাক্য: ${sentence.korean}`,
    },
  };
}

function rearrangeForLesson(lesson: LessonData, seed: number): Exercise | null {
  const sentence = sentenceForLesson(lesson, seed);
  if (!sentence) return null;
  const tokens = tokensOf(sentence.korean);
  if (tokens.length < 3) return null;
  let shuffledTokens = shuffled(tokens, seed + 11);
  if (shuffledTokens.join(' ') === tokens.join(' ')) {
    shuffledTokens = [...shuffledTokens.slice(1), shuffledTokens[0]];
  }
  const targetWord = lesson.vocabulary.find((word) => sentence.korean.includes(word.korean));
  return {
    id: `d${lesson.day}-rearrange`,
    type: 'rearrange',
    prompt: `Arrange the words to say: “${sentence.english}”`,
    promptBn: `শব্দগুলো সঠিক ক্রমে বলতে হবে: “${sentence.english}”`,
    instruction: 'Tap the words in the correct order.',
    instructionBn: 'শব্দগুলো শুধু মুখে বলুন অর্থাৎ ট্যাপ করুন।',
    tokens: shuffledTokens,
    answer: tokens.join(' '),
    wordKorean: targetWord?.korean,
    explanation: {
      en: `Correct order: ${sentence.korean}`,
      bn: `সঠিক ক্রম: ${sentence.korean}`,
    },
  };
}

function translationSentence(lesson: LessonData, seed: number): TranslationExercise | null {
  const pool = sentencePool(3, 12);
  if (pool.length < 4) return null;
  const target = sentenceForLesson(lesson, seed) ?? pool[seed % pool.length];
  const { options, answer } = makeOptions(target.korean, pool.map((line) => line.korean), seed + 23);
  const targetWord = lesson.vocabulary.find((word) => target.korean.includes(word.korean));
  return {
    id: `d${lesson.day}-translate-sentence`,
    type: 'translation',
    prompt: `Translate: “${target.english}”`,
    promptBn: `অনুবাদ করুন: “${target.english}”`,
    instruction: 'Choose the correct Korean sentence.',
    instructionBn: 'সঠিক কোরিয়ান বাক্য বলুন।',
    options,
    answer,
    wordKorean: targetWord?.korean,
    explanation: {
      en: `“${target.english}” is ${target.korean}.`,
      bn: `“${target.english}” হলো ${target.korean}।`,
    },
  };
}

function listeningSentence(lesson: LessonData, seed: number): ListeningExercise | null {
  const pool = sentencePool(3, 12);
  if (pool.length < 4) return null;
  const target = pool[(seed * 7) % pool.length];
  const { options, answer } = makeOptions(target.korean, pool.map((line) => line.korean), seed + 31);
  const targetWord = lesson.vocabulary.find((word) => target.korean.includes(word.korean));
  return {
    id: `d${lesson.day}-listen-sentence`,
    type: 'listening',
    prompt: 'Listen and choose the sentence you hear.',
    promptBn: 'শুনে সঠিক বাক্য বাছাই করুন।',
    instruction: 'Play the audio, then choose one sentence.',
    instructionBn: 'অডিও শুনুন, তারপর একটি বাক্য বাছাই করুন।',
    speak: target.korean,
    options,
    answer,
    wordKorean: targetWord?.korean,
    explanation: {
      en: `The audio says: ${target.korean} — “${target.english}”.`,
      bn: `অডিওতে বলা হয়েছে: ${target.korean} — “${target.english}”.`,
    },
  };
}

/**
 * Builds a stable, mixed exercise set for one existing lesson.
 * The same lesson always produces the same order, so retries are comparable.
 */
export function buildLessonExercises(lesson: LessonData): Exercise[] {
  const words = lesson.vocabulary;
  if (!words.length) return [];
  const enPool = words.map((word) => word.english);
  const koPool = words.map((word) => word.korean);
  const roPool = words.map((word) => word.romanization);
  const seed = lesson.day * 97 + 13;
  const exercises: Exercise[] = [];

  exercises.push(mcqMeaning(words[0], enPool, seed + 1, `d${lesson.day}-mcq-meaning`));
  exercises.push(listeningWord(words[1] ?? words[0], koPool, seed + 2, `d${lesson.day}-listen-word`));

  const pairWords = words.slice(0, 5);
  if (pairWords.length >= 3) {
    exercises.push({
      id: `d${lesson.day}-matching`,
      type: 'matching',
      prompt: 'Match each Korean word with its meaning.',
      instruction: 'Tap a Korean word, then tap its meaning.',
      pairs: pairWords.map((word, index) => ({ id: `p${index}`, left: word.korean, right: word.english })),
    });
  }

  const fill = fillBlankForLesson(lesson, seed + 3);
  if (fill) exercises.push(fill);

  exercises.push(translationWord(words[2] ?? words[0], koPool, seed + 4, `d${lesson.day}-translation-word`));

  const rearrange = rearrangeForLesson(lesson, seed + 5);
  if (rearrange) exercises.push(rearrange);

  exercises.push(typingWord(words[3] ?? words[0], seed + 6, `d${lesson.day}-typing`));
  exercises.push(mcqRomanization(words[4] ?? words[1] ?? words[0], roPool, seed + 7, `d${lesson.day}-mcq-romanization`));

  const sentenceTranslation = translationSentence(lesson, seed + 8);
  if (sentenceTranslation) exercises.push(sentenceTranslation);

  const sentenceListening = listeningSentence(lesson, seed + 9);
  if (sentenceListening) exercises.push(sentenceListening);

  return exercises;
}

/** A 12-question checkpoint for one module. */
export function buildCheckpoint(module: number): Exercise[] {
  const unit = getUnit(module);
  if (!unit) return [];
  const words = unique(
    unit.lessons.flatMap((lesson) => lesson.vocabulary.map((word) => word.korean)),
  )
    .map((korean) => unit.lessons.flatMap((lesson) => lesson.vocabulary).find((word) => word.korean === korean))
    .filter((word): word is Vocab => Boolean(word));

  if (words.length < 4) return [];
  const koPool = words.map((word) => word.korean);
  const enPool = words.map((word) => word.english);
  const roPool = words.map((word) => word.romanization);
  const picked = shuffled(words, module * 211 + 7).slice(0, 6);
  const seed = module * 401 + 19;
  const exercises: Exercise[] = [];

  picked.forEach((word, index) => {
    if (index % 2 === 0) {
      exercises.push(mcqMeaning(word, enPool, seed + index, `cp${module}-meaning-${index}`));
    } else {
      exercises.push(mcqRomanization(word, roPool, seed + index, `cp${module}-roman-${index}`));
    }
  });

  const listeningWords = shuffled(words, seed + 50).slice(0, 3);
  listeningWords.forEach((word, index) => {
    exercises.push(listeningWord(word, koPool, seed + 60 + index, `cp${module}-listen-${index}`));
  });

  const translationWords = shuffled(words, seed + 80).slice(0, 2);
  translationWords.forEach((word, index) => {
    exercises.push(translationWord(word, koPool, seed + 90 + index, `cp${module}-translate-${index}`));
  });

  const moduleSentences = unit.lessons
    .flatMap((lesson) => [
      ...(lesson.examples ?? []),
      ...lesson.dialogue.map((line) => ({ korean: line.korean, english: line.english, bangla: line.bangla })),
    ])
    .filter((sentence) => {
      const count = tokensOf(sentence.korean).length;
      return count >= 3 && count <= 12;
    });

  if (moduleSentences.length >= 4) {
    const target = moduleSentences[seed % moduleSentences.length];
    const { options, answer } = makeOptions(target.korean, moduleSentences.map((sentence) => sentence.korean), seed + 100);
    exercises.push({
      id: `cp${module}-sentence`,
      type: 'translation',
      prompt: `Translate: “${target.english}”`,
      instruction: 'Choose the correct Korean sentence.',
      options,
      answer,
      explanation: {
        en: `“${target.english}” is ${target.korean}.`,
        bn: `“${target.english}” হলো ${target.korean}।`,
      },
    });
  }

  return exercises;
}

/**
 * Builds a short mixed session from a list of words. Used by the daily challenge
 * and other smart-practice screens in Priority 2.
 */
export function buildWordSession(words: Vocab[], seed: number): Exercise[] {
  if (!words.length) return [];
  const koPool = words.map((word) => word.korean);
  const enPool = words.map((word) => word.english);
  const roPool = words.map((word) => word.romanization);
  const exercises: Exercise[] = [];

  words.slice(0, 8).forEach((word, index) => {
    const kind = index % 4;
    if (kind === 0) exercises.push(mcqMeaning(word, enPool, seed + index, `w${seed}-meaning-${index}`));
    if (kind === 1) exercises.push(listeningWord(word, koPool, seed + index, `w${seed}-listen-${index}`));
    if (kind === 2) exercises.push(translationWord(word, koPool, seed + index, `w${seed}-translate-${index}`));
    if (kind === 3) exercises.push(typingWord(word, seed + index, `w${seed}-typing-${index}`));
  });

  return exercises;
}

/** Full vocabulary pool, useful for smart practice and mistake notebooks. */
export function courseVocabulary(): Vocab[] {
  return allVocab();
}

/* ------------------------------------------------------------------ */
/* Checkpoint scores (device-local)                                    */
/* ------------------------------------------------------------------ */

const CHECKPOINT_PREFIX = 'hangul60:checkpoint:';

export function readCheckpointScore(module: number): CheckpointScore | null {
  try {
    const raw = localStorage.getItem(`${CHECKPOINT_PREFIX}${module}`);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<CheckpointScore>;
    if (
      typeof value.best !== 'number' ||
      typeof value.total !== 'number' ||
      typeof value.attempts !== 'number' ||
      typeof value.lastAt !== 'string'
    ) {
      return null;
    }
    return { best: value.best, total: value.total, attempts: value.attempts, lastAt: value.lastAt };
  } catch {
    return null;
  }
}

export function saveCheckpointScore(module: number, score: number, total: number): CheckpointScore {
  const previous = readCheckpointScore(module);
  const next: CheckpointScore = {
    best: Math.max(previous?.best ?? 0, score),
    total,
    attempts: (previous?.attempts ?? 0) + 1,
    lastAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(`${CHECKPOINT_PREFIX}${module}`, JSON.stringify(next));
  } catch {
    // Storage blocked: the result is still shown for this visit.
  }
  return next;
}
