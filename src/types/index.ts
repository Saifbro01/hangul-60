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
  options: string[];
  answer: number; // index into options
}

export interface WritingExercise {
  prompt: string;
  answers: string[]; // accepted Korean answers (spacing and punctuation are ignored when checking)
  hint?: string;
}

export interface LessonData {
  day: number;
  module: number;
  title: string;
  description: string;
  objectives: string[];
  explainEn: string; // grammar explanation in English
  explainBn: string; // grammar explanation in Bangla
  vocabulary: Vocab[]; // 10 items: used as the reading material and quiz source
  examples?: ExampleSentence[];
  realLife?: string[];
  dialogue: DialogueLine[];
  listeningQuestions?: ListeningQuestion[];
  roleplay: { scenario: string; prompt: string };
  challenge: { prompt: string; target: string }; // spoken challenge
  writing?: WritingExercise;
  homework: { vocabulary: string; reading: string; listening: string; speaking: string };
}

export interface QuizQuestion {
  id: string;
  kind: 'mcq' | 'listening';
  prompt: string;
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

export interface ProgressState {
  version: 1;
  lessons: Record<string, LessonProgress>;
  attempts: QuizAttempt[];
  bookmarks: Vocab[];
  daily: Record<string, DailyActivity>; // keys are local dates YYYY-MM-DD
  loginDays?: string[]; // local dates on which the learner opened the app
  lastLessonDay: number | null;
}
