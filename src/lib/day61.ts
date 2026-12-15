import type { LessonData, ProgressState, Vocab } from '../types';
import type { SurvivalScenario } from '../data/survival';
import type { Exercise } from '../engine/types';
import { localDateKey } from './localDate';

/**
 * Day 61+ — the forward routine for learners who finished all 60 days.
 *
 * Everything is generated from content that already exists in the course
 * (lesson vocabulary, example/dialogue sentences, survival scenarios and
 * their quizzes). No Korean sentence or word is invented here; only the
 * question framing is new. The whole session is seeded by the local date,
 * so "today's session" is identical on every visit that day and retries
 * are comparable, exactly like the daily challenge.
 */

export const DAY61_QUESTION_COUNT = 12;

/** Stable numeric seed for a local date key (YYYY-MM-DD). */
export function day61Seed(dateKey: string): number {
  let hash = 2166136261;
  const text = `day61:${dateKey}`;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0 || 1;
}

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

type Rng = () => number;

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pick<T>(items: readonly T[], rng: Rng): T | null {
  if (!items.length) return null;
  return items[Math.floor(rng() * items.length)];
}

function makeOptions(correct: string, pool: readonly string[], rng: Rng): { options: string[]; answer: number } {
  const distractors = shuffled([...new Set(pool.filter((item) => item && item !== correct))], rng).slice(0, 3);
  const options = shuffled([correct, ...distractors], rng);
  return { options, answer: options.indexOf(correct) };
}

interface Sentence {
  korean: string;
  english: string;
  bangla?: string;
  day: number;
  module: number;
}

function tokensOf(korean: string): string[] {
  return korean
    .replace(/[.!?。！？]+$/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function uniqueVocab(lessons: readonly LessonData[]): Vocab[] {
  const seen = new Set<string>();
  const out: Vocab[] = [];
  for (const lesson of lessons) {
    for (const word of lesson.vocabulary) {
      if (seen.has(word.korean)) continue;
      seen.add(word.korean);
      out.push(word);
    }
  }
  return out;
}

function sentencePool(lessons: readonly LessonData[]): Sentence[] {
  const seen = new Set<string>();
  const out: Sentence[] = [];
  for (const lesson of lessons) {
    const lines: Sentence[] = [
      ...(lesson.examples ?? []).map((line) => ({ ...line, day: lesson.day, module: lesson.module })),
      ...lesson.dialogue.map((line) => ({
        korean: line.korean,
        english: line.english,
        bangla: line.bangla,
        day: lesson.day,
        module: lesson.module,
      })),
    ];
    for (const line of lines) {
      const korean = line.korean.trim().replace(/\s+/g, ' ');
      const count = tokensOf(korean).length;
      if (!korean || !line.english || seen.has(korean) || count < 3 || count > 10) continue;
      seen.add(korean);
      out.push({ ...line, korean });
    }
  }
  return out;
}

export interface Day61Session {
  date: string;
  exercises: Exercise[];
  /** Conversation scenario of the day, from the existing survival content. */
  scenario: SurvivalScenario | null;
  /** Grammar focus of the day: an existing lesson whose explanation is revisited. */
  grammarLesson: LessonData | null;
  /** Words the scored questions test, for the pre-session preview. */
  focusWords: Vocab[];
}

/**
 * Builds today's Day 61+ session: 12 mixed TOPIK-I-style questions
 * (meaning, listening, translation, cloze, sentence order, typing and one
 * survival-scenario question), plus a conversation scenario and a grammar
 * focus to read before starting. Deterministic for a given date + content.
 */
export function buildDay61Session(
  lessons: readonly LessonData[],
  scenarios: readonly SurvivalScenario[],
  dateKey: string = localDateKey(),
): Day61Session {
  const rng = mulberry32(day61Seed(dateKey));
  const vocab = uniqueVocab(lessons);
  const sentences = sentencePool(lessons);
  const enPool = vocab.map((word) => word.english);
  const koPool = vocab.map((word) => word.korean);
  const roPool = vocab.map((word) => word.romanization);
  const sentenceKoPool = sentences.map((line) => line.korean);

  // Distinct focus words for the word questions, drawn from the whole course.
  const wordDeck = shuffled(vocab, rng);
  let wordIndex = 0;
  const nextWord = (): Vocab | null => (wordIndex < wordDeck.length ? wordDeck[wordIndex++] : null);

  const sentenceDeck = shuffled(sentences, rng);
  let sentenceIndex = 0;
  const nextSentence = (): Sentence | null =>
    sentenceIndex < sentenceDeck.length ? sentenceDeck[sentenceIndex++] : null;

  const exercises: Exercise[] = [];
  const focusWords: Vocab[] = [];
  const noteWord = (word: Vocab | null) => {
    if (word && !focusWords.some((item) => item.korean === word.korean)) focusWords.push(word);
  };
  const id = (kind: string) => `day61-${dateKey}-${exercises.length}-${kind}`;

  const meaning = (): Exercise | null => {
    const word = nextWord();
    if (!word) return null;
    noteWord(word);
    const { options, answer } = makeOptions(word.english, enPool, rng);
    return {
      id: id('meaning'),
      type: 'mcq',
      prompt: `What does “${word.korean}” mean?`,
      promptBn: `“${word.korean}” শব্দের অর্থ কী?`,
      instruction: 'Choose the correct meaning.',
      instructionBn: 'সঠিক অর্থ বাছাই করুন।',
      options,
      answer,
      wordKorean: word.korean,
      explanation: {
        en: `${word.korean} (${word.romanization}) means “${word.english}”.`,
        bn: `${word.korean} (${word.romanization}) অর্থ “${word.bangla}”.`,
      },
    };
  };

  const reverse = (): Exercise | null => {
    const word = nextWord();
    if (!word) return null;
    noteWord(word);
    const { options, answer } = makeOptions(word.korean, koPool, rng);
    return {
      id: id('reverse'),
      type: 'mcq',
      prompt: `Which Korean word means “${word.english}”?`,
      promptBn: `“${word.english}” এর কোরিয়ান শব্দ কোনটি?`,
      instruction: 'Choose the correct Korean word.',
      instructionBn: 'সঠিক কোরিয়ান শব্দ বাছাই করুন।',
      options,
      answer,
      wordKorean: word.korean,
      explanation: {
        en: `“${word.english}” is ${word.korean} (${word.romanization}).`,
        bn: `“${word.english}” হলো ${word.korean} (${word.romanization})।`,
      },
    };
  };

  const romanization = (): Exercise | null => {
    const word = nextWord();
    if (!word) return null;
    noteWord(word);
    const { options, answer } = makeOptions(word.romanization, roPool, rng);
    return {
      id: id('romanization'),
      type: 'mcq',
      prompt: `How is “${word.korean}” pronounced?`,
      promptBn: `“${word.korean}” কীভাবে উচ্চারণ করা হয় (রোমানাইজেশন)?`,
      instruction: 'Choose the correct romanization.',
      instructionBn: 'সঠিক রোমানাইজেশন বাছাই করুন।',
      options,
      answer,
      wordKorean: word.korean,
      explanation: {
        en: `${word.korean} is romanized as “${word.romanization}”.`,
        bn: `${word.korean}-এর রোমানাইজেশন “${word.romanization}”।`,
      },
    };
  };

  const listeningWord = (): Exercise | null => {
    const word = nextWord();
    if (!word) return null;
    noteWord(word);
    const { options, answer } = makeOptions(word.korean, koPool, rng);
    return {
      id: id('listening-word'),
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
        bn: `অডিওতে বলা হয়েছে ${word.korean} (${word.romanization}) — “${word.bangla}”।`,
      },
    };
  };

  const typing = (): Exercise | null => {
    const word = nextWord();
    if (!word) return null;
    noteWord(word);
    return {
      id: id('typing'),
      type: 'typing',
      prompt: `Type the Korean word for “${word.english}”`,
      promptBn: `“${word.english}” এর কোরিয়ান শব্দ টাইপ করুন`,
      instruction: 'Spacing and punctuation are ignored.',
      instructionBn: 'স্পেস ও বিরামচিহ্ন উপেক্ষা করা হয়।',
      answer: word.korean,
      accepted: [...new Set([word.korean, word.korean.replace(/\s+/g, '')])],
      hint: word.romanization,
      wordKorean: word.korean,
      explanation: {
        en: `The answer is ${word.korean} (${word.romanization}) — “${word.english}”.`,
        bn: `উত্তর হলো ${word.korean} (${word.romanization}) — “${word.bangla}”।`,
      },
    };
  };

  const fillBlank = (): Exercise | null => {
    // Cloze: blank out a course word inside a real example/dialogue sentence.
    for (let attempt = 0; attempt < sentenceDeck.length; attempt += 1) {
      const sentence = nextSentence();
      if (!sentence) return null;
      const word = vocab.find(
        (item) => item.korean.length >= 2 && sentence.korean.includes(item.korean),
      );
      if (!word) continue;
      noteWord(word);
      const { options, answer } = makeOptions(word.korean, koPool, rng);
      return {
        id: id('fill-blank'),
        type: 'fill-blank',
        prompt: 'Complete the sentence with the missing word.',
        promptBn: 'বাক্যটিতে অনুপস্থিত শব্দটি পূরণ করুন।',
        instruction: 'Choose the word that fits the blank.',
        instructionBn: 'শূন্যস্থানে মানানসই শব্দ বাছাই করুন।',
        sentence: sentence.korean.replace(word.korean, '___'),
        options,
        answer,
        wordKorean: word.korean,
        explanation: {
          en: `${word.korean} (${word.romanization}) means “${word.english}”. The full sentence: ${sentence.korean}`,
          bn: `${word.korean} (${word.romanization}) অর্থ “${word.bangla}”। পূর্ণ বাক্য: ${sentence.korean}`,
        },
      };
    }
    return null;
  };

  const rearrange = (): Exercise | null => {
    const sentence = nextSentence();
    if (!sentence) return null;
    const tokens = tokensOf(sentence.korean);
    if (tokens.length < 3) return null;
    let mixed = shuffled(tokens, rng);
    if (mixed.join(' ') === tokens.join(' ')) mixed = [...mixed.slice(1), mixed[0]];
    const word = vocab.find((item) => sentence.korean.includes(item.korean)) ?? null;
    noteWord(word);
    return {
      id: id('rearrange'),
      type: 'rearrange',
      prompt: `Arrange the words to say: “${sentence.english}”`,
      promptBn: `শব্দগুলো সঠিক ক্রমে সাজান: “${sentence.english}”`,
      instruction: 'Tap the words in the correct order.',
      instructionBn: 'শব্দগুলো সঠিক ক্রমে ট্যাপ করুন।',
      tokens: mixed,
      answer: tokens.join(' '),
      wordKorean: word?.korean,
      explanation: {
        en: `Correct order: ${sentence.korean}`,
        bn: `সঠিক ক্রম: ${sentence.korean}`,
      },
    };
  };

  const listeningSentence = (): Exercise | null => {
    const sentence = nextSentence();
    if (!sentence || sentences.length < 4) return null;
    const { options, answer } = makeOptions(sentence.korean, sentenceKoPool, rng);
    const word = vocab.find((item) => sentence.korean.includes(item.korean)) ?? null;
    noteWord(word);
    return {
      id: id('listening-sentence'),
      type: 'listening',
      prompt: 'Listen and choose the sentence you hear.',
      promptBn: 'শুনে সঠিক বাক্য বাছাই করুন।',
      instruction: 'Play the audio, then choose one sentence.',
      instructionBn: 'অডিও শুনুন, তারপর একটি বাক্য বাছাই করুন।',
      speak: sentence.korean,
      options,
      answer,
      wordKorean: word?.korean,
      explanation: {
        en: `The audio says: ${sentence.korean} — “${sentence.english}”.`,
        bn: `অডিওতে বলা হয়েছে: ${sentence.korean} — “${sentence.english}”।`,
      },
    };
  };

  const translationSentence = (): Exercise | null => {
    const sentence = nextSentence();
    if (!sentence || sentences.length < 4) return null;
    const { options, answer } = makeOptions(sentence.korean, sentenceKoPool, rng);
    const word = vocab.find((item) => sentence.korean.includes(item.korean)) ?? null;
    noteWord(word);
    return {
      id: id('translation-sentence'),
      type: 'translation',
      prompt: `Translate: “${sentence.english}”`,
      promptBn: `অনুবাদ করুন: “${sentence.english}”`,
      instruction: 'Choose the correct Korean sentence.',
      instructionBn: 'সঠিক কোরিয়ান বাক্য বাছাই করুন।',
      options,
      answer,
      wordKorean: word?.korean,
      explanation: {
        en: `“${sentence.english}” is ${sentence.korean}.`,
        bn: `“${sentence.english}” হলো ${sentence.korean}।`,
      },
    };
  };

  const scenario = pick(scenarios, rng);
  const survivalQuiz = (): Exercise | null => {
    const quiz = scenario ? pick(scenario.quiz, rng) : null;
    if (!scenario || !quiz || quiz.options.length < 2) return null;
    return {
      id: id('survival'),
      type: 'mcq',
      prompt: quiz.question,
      promptBn: quiz.question,
      instruction: `Survival scenario: ${scenario.titleEn}`,
      instructionBn: `সারভাইভাল পরিস্থিতি: ${scenario.titleEn}`,
      options: [...quiz.options],
      answer: quiz.answer,
      explanation: { en: quiz.explanation, bn: quiz.explanation },
    };
  };

  // Fixed daily mix, TOPIK-I style: words, ear, cloze, order, typing, real life.
  const plan: (() => Exercise | null)[] = [
    meaning,
    listeningWord,
    reverse,
    fillBlank,
    meaning,
    rearrange,
    listeningSentence,
    reverse,
    translationSentence,
    typing,
    survivalQuiz,
    fillBlank,
  ];
  for (const build of plan) {
    const exercise = build();
    if (exercise) exercises.push(exercise);
  }
  // Top up with word questions if some content type was unavailable.
  while (exercises.length < DAY61_QUESTION_COUNT) {
    const exercise = meaning() ?? romanization();
    if (!exercise) break;
    exercises.push(exercise);
  }

  // Grammar focus: revisit one existing explanation, favouring grammar modules.
  const grammarPool = lessons.filter((lesson) => lesson.module >= 3 && lesson.explainEn);
  const grammarLesson = pick(grammarPool.length ? grammarPool : lessons, rng);

  return { date: dateKey, exercises, scenario, grammarLesson, focusWords };
}

/** Best Day 61+ result recorded for a date, or null. */
export function day61Record(state: ProgressState, dateKey: string = localDateKey()) {
  return state.day61?.[dateKey] ?? null;
}

/** How many distinct days have a completed Day 61+ session. */
export function day61CompletedCount(state: ProgressState): number {
  return Object.keys(state.day61 ?? {}).length;
}

export function day61Percent(score: number, total: number): number {
  return total > 0 ? Math.round((score / total) * 100) : 0;
}
