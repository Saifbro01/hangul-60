export interface Vocab {
  korean: string;
  romanization: string;
  bangla: string;
  english: string;
}

export interface DialogueLine {
  speaker: string;
  korean: string;
  english: string;
  /** Optional Bangla translation of the line. Shown when present. */
  bangla?: string;
}

export interface ExampleSentence {
  korean: string;
  bangla: string;
  english: string;
}

export interface ListeningQuestion {
  speak?: string; // Korean line to play before the question
  question: string;
  questionBn?: string; // Bangla version of the question
  instruction?: string;
  instructionBn?: string; // Bangla version of the instruction
  options: string[];
  answer: number; // index into options
}

export interface WritingExercise {
  prompt: string;
  answers: string[]; // accepted Korean answers (spacing and punctuation are ignored when checking)
  hint?: string;
  promptBn?: string; // Bangla version of the prompt
  hintBn?: string; // Bangla version of the hint
}

export interface LessonData {
  day: number;
  module: number;
  title: string;
  description: string;
  objectives: string[];
  titleBn?: string; // Bangla version of the lesson title
  descriptionBn?: string; // Bangla version of the lesson description
  objectivesBn?: string[]; // Bangla versions of the objectives
  explainEn: string; // grammar explanation in English
  explainBn: string; // grammar explanation in Bangla
  vocabulary: Vocab[]; // 10 items: used as the reading material and quiz source
  examples?: ExampleSentence[];
  realLife?: string[];
  realLifeBn?: string[]; // Bangla versions of the real-life lines
  dialogue: DialogueLine[];
  listeningQuestions?: ListeningQuestion[];
  roleplay: { scenario: string; prompt: string };
  roleplayBn?: { scenario: string; prompt: string }; // Bangla versions
  challenge: { prompt: string; target: string }; // spoken challenge
  challengeBn?: { prompt: string; target: string }; // Bangla versions
  writing?: WritingExercise;
  writingBn?: WritingExercise; // Bangla versions of the writing exercise
  homework: { vocabulary: string; reading: string; listening: string; speaking: string };
  homeworkBn?: { vocabulary: string; reading: string; listening: string; speaking: string }; // Bangla versions of the homework
}

export interface QuizQuestion {
  id: string;
  kind: 'mcq' | 'listening';
  prompt: string;
  promptBn?: string; // Bangla version of the prompt
  instruction?: string;
  instructionBn?: string; // Bangla version of the instruction
  speak?: string; // Korean text read aloud for listening questions
  options: string[];
  answer: number; // index into options
  wordKorean: string;
}

export interface LessonProgress {
  reading: boolean;
  listening: boolean;
  speaking: boolean;
  quizBest: number | null; // percent
  completed: boolean;
  completedAt: string | null;
}

export interface QuizAttempt {
  id: string;
  day: number;
  score: number;
  total: number;
  date: string; // ISO timestamp
  wrong: string[]; // Korean words answered incorrectly
}

export interface DailyActivity {
  minutes: number;
  xp: number;
}

/** A spaced-repetition card. Dates use the learner's local calendar (YYYY-MM-DD). */
export interface ReviewCard {
  korean: string;
  due: string;
  interval: number;
  ease: number;
  reps: number;
  lapses: number;
  lastReviewed: string | null;
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

/** Accuracy per exercise type, used by weakness detection. */
export interface SkillStat {
  correct: number;
  total: number;
}

/** Best result for one day's daily challenge. */
export interface ChallengeRecord {
  date: string;
  score: number;
  total: number;
  completedAt: string;
}

export type MissionType = 'words' | 'lesson' | 'game' | 'speaking' | 'dictation' | 'xp' | 'challenge';

/** One claimed daily mission (feature 5). Stored in progress state; the
 *  daily_challenges table only holds quiz score/total, so no migration. */
export interface MissionRecord {
  date: string;
  type: MissionType;
  xp: number;
  claimedAt: string;
}

/** XP Rewards Shop state: equipped reward ids + streak-freeze days used. */
export interface RewardsState {
  title: string | null;
  outfit: string | null;
  frame: string | null;
  /** XP spent from the spendable balance (pet changes etc.). Lifetime XP
   *  for achievements/shop unlocks is never reduced by spending. */
  spentXp?: number;
  /** Local dates (YYYY-MM-DD) a streak freeze protected. */
  freezesUsed: string[];
  updatedAt: string | null;
}

/** Animals the learner can choose as their pet. */
export type PetSpecies = 'tiger' | 'cat' | 'dog' | 'rabbit' | 'panda' | 'fox';

/** The learner's pet (default: tiger named Horangi, 호랑이). */
export interface PetState {
  name: string;
  species?: PetSpecies;
  /** True once the learner has made their free first pet choice. */
  chosen?: boolean;
  /** Purchased pet outfit/room item ids (spendable XP). */
  ownedItems?: string[];
  /** Equipped purchased outfit id. */
  outfitId?: string | null;
  /** Equipped room background id. */
  roomId?: string | null;
  updatedAt: string | null;
}

export interface ProgressState {
  version: 1;
  lessons: Record<string, LessonProgress>;
  attempts: QuizAttempt[];
  bookmarks: Vocab[];
  daily: Record<string, DailyActivity>; // keys are local dates YYYY-MM-DD
  loginDays?: string[]; // local dates on which the learner opened the app
  lastLessonDay: number | null;
  /** Optional smart-revision data. Older saved states simply omit these keys. */
  reviews?: Record<string, ReviewCard>;
  skills?: Record<string, SkillStat>;
  challenges?: Record<string, ChallengeRecord>;
  /**
   * Best Day 61+ session per local date. Syncs via the day61_sessions
   * table (migration 0012); until that is applied it stays device-local
   * (export/import carries it either way).
   */
  day61?: Record<string, ChallengeRecord>;
  /** Claimed daily missions by local date. Older states omit this. */
  missions?: Record<string, MissionRecord>;
  /** Per-day mission activity counters, e.g. { '2026-12-16': { game: 1 } }. */
  missionActivity?: Record<string, Record<string, number>>;
  /** XP Rewards Shop equips/freezes. Older states omit this. */
  rewards?: RewardsState;
  /** Pet species + name. Older states omit this (default tiger Horangi). */
  pet?: PetState;
  /**
   * True once the +200 XP invited-friend bonus has been mirrored into the
   * local daily ledger (the server grant is the source of truth; this flag
   * only stops the local mirror being applied twice).
   */
  referralBonusApplied?: boolean;
}
