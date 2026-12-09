import type { Language } from './i18n';
import { banglaFor } from '../data/lessonBangla';
import type { DialogueLine, LessonData, ListeningQuestion, QuizQuestion, WritingExercise } from '../types';
import type { EngineStage, EngineUnit } from '../engine/types';

/** Picks the Bangla string when the interface is Bangla and the Bangla copy exists. */
export function pick(bn: string | undefined, en: string, language: Language): string {
  return language === 'bn' && bn ? bn : en;
}

export function lessonTitle(lesson: LessonData, language: Language): string {
  return pick(lesson.titleBn ?? banglaFor(lesson.day)?.title, lesson.title, language);
}

export function lessonDescription(lesson: LessonData, language: Language): string {
  return pick(lesson.descriptionBn ?? banglaFor(lesson.day)?.description, lesson.description, language);
}

export function lessonObjectives(lesson: LessonData, language: Language): string[] {
  if (language === 'bn') {
    if (lesson.objectivesBn?.length) return lesson.objectivesBn;
    const mapped = banglaFor(lesson.day)?.objectives;
    if (mapped?.length) return mapped;
  }
  return lesson.objectives;
}

export function lessonRealLife(lesson: LessonData, language: Language): string[] {
  const bn = lesson.realLifeBn;
  if (language === 'bn' && bn?.length) return bn;
  return lesson.realLife ?? [];
}

export function lessonHomework(
  lesson: LessonData,
  language: Language,
): { vocabulary: string; reading: string; listening: string; speaking: string } {
  if (language === 'bn') {
    if (lesson.homeworkBn) return { ...lesson.homeworkBn };
    const mapped = banglaFor(lesson.day)?.homework;
    if (mapped) return { ...mapped };
  }
  return { ...lesson.homework };
}

export function lessonRoleplay(lesson: LessonData, language: Language): { scenario: string; prompt: string } {
  const roleplay = lesson.roleplayBn;
  if (language === 'bn' && roleplay) return { ...roleplay };
  return { ...lesson.roleplay };
}

export function lessonChallenge(lesson: LessonData, language: Language): { prompt: string; target: string } {
  const challenge = lesson.challengeBn;
  if (language === 'bn' && challenge) return { ...challenge };
  return { ...lesson.challenge };
}

export function lessonWriting(lesson: LessonData, language: Language): WritingExercise | undefined {
  if (language === 'bn' && lesson.writingBn) return lesson.writingBn;
  return lesson.writing;
}

export function lessonExplain(lesson: LessonData, language: Language): string {
  return language === 'bn' ? lesson.explainBn : lesson.explainEn;
}

export function lessonListeningQuestions(lesson: LessonData, language: Language): ListeningQuestion[] {
  const questions = lesson.listeningQuestions;
  if (!questions?.length) return [];
  if (language !== 'bn') return questions;
  return questions.map((question) => ({
    ...question,
    question: question.questionBn ?? question.question,
    instruction: question.instructionBn ?? question.instruction ?? question.question,
  }));
}

export function lessonDialogueLines(lesson: LessonData, language: Language): DialogueLine[] {
  const lines = lesson.dialogue;
  if (language !== 'bn') return lines;
  return lines.map((line) => ({
    ...line,
    english: line.bangla ?? line.english,
  }));
}

export function quizPrompt(question: QuizQuestion, language: Language): string {
  if (language === 'bn' && question.promptBn) return question.promptBn;
  return question.prompt;
}

export function quizInstruction(question: QuizQuestion, language: Language): string {
  if (language === 'bn' && question.instructionBn) return question.instructionBn;
  return question.instruction ?? '';
}

export function stageTitle(stage: EngineStage, language: Language): string {
  return language === 'bn' && stage.titleBn ? stage.titleBn : stage.title;
}

export function stageDescription(stage: EngineStage, language: Language): string {
  return language === 'bn' && stage.descriptionBn ? stage.descriptionBn : stage.description;
}

export function unitTitle(unit: EngineUnit, language: Language): string {
  return unit.title;
}
