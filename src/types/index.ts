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
}

export interface LessonData {
  day: number;
  module: number;
  title: string;
  description: string;
  objectives: string[];
  explainEn: string;
  explainBn: string;
  vocabulary: Vocab[]; // 10 items: used as the reading material and quiz source
  dialogue: DialogueLine[];
  roleplay: { scenario: string; prompt: string };
  challenge: { prompt: string; target: string }; // spoken challenge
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
  lastLessonDay: number | null;
}
