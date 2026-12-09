import { describe, expect, it } from 'vitest';
import type { LessonData } from '../types';
import { LESSONS } from '../data/lessons';
import { LESSON_BN } from '../data/lessonBangla';
import {
  lessonChallenge,
  lessonDescription,
  lessonExplain,
  lessonHomework,
  lessonObjectives,
  lessonRealLife,
  lessonRoleplay,
  lessonTitle,
  lessonWriting,
  pick,
  quizPrompt,
} from './lessonText';

const base: LessonData = {
  day: 1,
  module: 1,
  title: 'Vowels',
  description: 'Learn vowels.',
  objectives: ['Recognise vowels', 'Pronounce vowels'],
  explainEn: 'English explanation.',
  explainBn: 'বাংলা ব্যাখ্যা।',
  vocabulary: [],
  dialogue: [],
  roleplay: { scenario: 'Scenario', prompt: 'Prompt' },
  challenge: { prompt: 'Say it.', target: '아' },
  homework: { vocabulary: 'Vocab HW', reading: 'Reading HW', listening: 'Listening HW', speaking: 'Speaking HW' },
};

describe('lessonText', () => {
  it('picks Bangla only when available', () => {
    expect(pick(undefined, 'en', 'bn')).toBe('en');
    expect(pick('বাংলা', 'en', 'bn')).toBe('বাংলা');
    expect(pick('বাংলা', 'en', 'en')).toBe('en');
  });

  it('falls back to English lesson fields', () => {
    expect(lessonTitle(base, 'bn')).toBe('Vowels');
    expect(lessonDescription(base, 'bn')).toBe('Learn vowels.');
    expect(lessonObjectives(base, 'bn')).toEqual(base.objectives);
    expect(lessonRealLife(base, 'bn')).toEqual([]);
    expect(lessonRoleplay(base, 'bn')).toEqual(base.roleplay);
    expect(lessonChallenge(base, 'bn')).toEqual(base.challenge);
    expect(lessonWriting(base, 'bn')).toBeUndefined();
  });

  it('prefers Bangla fields when present', () => {
    const bn: LessonData = {
      ...base,
      titleBn: 'স্বর',
      descriptionBn: 'স্বর শিখুন।',
      objectivesBn: ['স্বর চিনুন'],
      realLifeBn: ['বাস্তব ব্যবহার'],
      realLife: ['Real use'],
      homeworkBn: { vocabulary: 'V', reading: 'R', listening: 'L', speaking: 'S' },
      homework: { vocabulary: 'E1', reading: 'E2', listening: 'E3', speaking: 'E4' },
      roleplayBn: { scenario: 'বাংলা scenario', prompt: 'বাংলা prompt' },
      challengeBn: { prompt: 'বাংলা prompt', target: '아' },
      writing: { prompt: 'Write', answers: ['아'], hint: 'hint', promptBn: 'লিখুন', hintBn: 'সাহায্য' },
      writingBn: { prompt: 'লিখুন BN', answers: ['아'], hint: 'সাহায্য BN' },
    };
    expect(lessonTitle(bn, 'bn')).toBe('স্বর');
    expect(lessonTitle(bn, 'en')).toBe('Vowels');
    expect(lessonDescription(bn, 'bn')).toBe('স্বর শিখুন।');
    expect(lessonObjectives(bn, 'bn')).toEqual(['স্বর চিনুন']);
    expect(lessonObjectives(bn, 'en')).toEqual(base.objectives);
    expect(lessonRealLife(bn, 'bn')).toEqual(['বাস্তব ব্যবহার']);
    expect(lessonRealLife(bn, 'en')).toEqual(['Real use']);
    expect(lessonHomework(bn, 'bn')).toEqual({ vocabulary: 'V', reading: 'R', listening: 'L', speaking: 'S' });
    expect(lessonHomework(bn, 'en').vocabulary).toBe('E1');
    expect(lessonRoleplay(bn, 'bn').prompt).toBe('বাংলা prompt');
    expect(lessonChallenge(bn, 'bn').prompt).toBe('বাংলা prompt');
    expect(lessonWriting(bn, 'bn')?.prompt).toBe('লিখুন BN');
    expect(lessonWriting(bn, 'en')?.prompt).toBe('Write');
  });

  it('uses Bangla grammar explanation in Bangla mode', () => {
    expect(lessonExplain(base, 'en')).toBe('English explanation.');
    expect(lessonExplain(base, 'bn')).toBe('বাংলা ব্যাখ্যা।');
  });

  it('uses Bangla quiz prompts when present', () => {
    expect(quizPrompt({ id: 'q1', kind: 'mcq', prompt: 'What?', options: ['a'], answer: 0, wordKorean: '아' }, 'en')).toBe('What?');
    expect(
      quizPrompt({ id: 'q1', kind: 'mcq', prompt: 'What?', promptBn: 'কী?', options: ['a'], answer: 0, wordKorean: '아' }, 'bn'),
    ).toBe('কী?');
  });

  it('has Bangla metadata for every lesson from Day 3 to Day 60', () => {
    const mapped = LESSONS.filter((lesson) => lesson.day >= 3);
    expect(mapped).toHaveLength(58);
    expect(Object.keys(LESSON_BN)).toHaveLength(58);
    for (const lesson of mapped) {
      expect(lessonTitle(lesson, 'bn')).not.toBe(lesson.title);
      expect(lessonDescription(lesson, 'bn')).not.toBe(lesson.description);
      expect(lessonObjectives(lesson, 'bn')).toHaveLength(lesson.objectives.length);
      expect(lessonHomework(lesson, 'bn').vocabulary).not.toBe(lesson.homework.vocabulary);
      expect(lessonTitle(lesson, 'en')).toBe(lesson.title);
    }
  });
});
