import type { LessonData, Vocab } from '../types';

/** Every exercise the universal engine can render and score. */
export type ExerciseType =
  | 'mcq'
  | 'matching'
  | 'translation'
  | 'rearrange'
  | 'fill-blank'
  | 'listening'
  | 'typing';

export interface ExerciseExplanation {
  en: string;
  bn: string;
}

interface ExerciseBase {
  id: string;
  type: ExerciseType;
  /** The question shown above the answer area. */
  prompt: string;
  /** Optional Bangla version of the question. */
  promptBn?: string;
  /** Optional short instruction, e.g. "Choose one answer". */
  instruction?: string;
  /** Optional Bangla version of the instruction. */
  instructionBn?: string;
  /** Korean word this exercise tests. Wrong answers feed the mistake notebook. */
  wordKorean?: string;
  explanation?: ExerciseExplanation;
}

export interface McqExercise extends ExerciseBase {
  type: 'mcq';
  options: string[];
  answer: number;
}

export interface TranslationExercise extends ExerciseBase {
  type: 'translation';
  options: string[];
  answer: number;
}

export interface FillBlankExercise extends ExerciseBase {
  type: 'fill-blank';
  /** Sentence containing a single ___ placeholder. */
  sentence: string;
  options: string[];
  answer: number;
}

export interface ListeningExercise extends ExerciseBase {
  type: 'listening';
  /** Korean text spoken by the audio player. */
  speak: string;
  options: string[];
  answer: number;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingExercise extends ExerciseBase {
  type: 'matching';
  pairs: MatchingPair[];
}

export interface RearrangeExercise extends ExerciseBase {
  type: 'rearrange';
  /** Shuffled word chips. */
  tokens: string[];
  /** Correct sentence with single spaces. */
  answer: string;
}

export interface TypingExercise extends ExerciseBase {
  type: 'typing';
  answer: string;
  /** Extra accepted spellings (for example with or without spaces). */
  accepted: string[];
  hint?: string;
}

export type Exercise =
  | McqExercise
  | TranslationExercise
  | FillBlankExercise
  | ListeningExercise
  | MatchingExercise
  | RearrangeExercise
  | TypingExercise;

export interface ExerciseResult {
  exerciseId: string;
  type: ExerciseType;
  correct: boolean;
  wordKorean?: string;
}

export interface SessionResult {
  score: number;
  total: number;
  wrong: string[];
  results: ExerciseResult[];
}

export interface EngineStage {
  id: string;
  title: string;
  korean: string;
  description: string;
  titleBn?: string;
  descriptionBn?: string;
  modules: number[];
}

export interface EngineUnit {
  id: string;
  module: number;
  title: string;
  stageId: string;
  days: readonly [number, number];
  lessons: LessonData[];
  checkpoint: EngineCheckpoint;
}

export interface EngineCheckpoint {
  id: string;
  module: number;
  title: string;
  description: string;
  lessonDays: number[];
  titleBn?: string;
  descriptionBn?: string;
}

export interface CheckpointScore {
  best: number;
  total: number;
  attempts: number;
  lastAt: string;
}

/** A word selected for a review deck, with the data needed by the flashcard UI. */
export interface ReviewWord extends Vocab {
  source: 'bookmark' | 'mistake' | 'course';
  wrongCount: number;
}
