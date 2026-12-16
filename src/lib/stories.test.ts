import { describe, expect, it } from 'vitest';
import {
  STORIES,
  getStory,
  gradeStory,
  parseStoryProgress,
  recordStoryCompletion,
  storiesCompletedCount,
  storyGlossary,
  storyStorageKey,
  storyXp,
} from './stories';

describe('story catalogue', () => {
  it('ships 8 graded original stories', () => {
    expect(STORIES).toHaveLength(8);
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(8);
    const levels = STORIES.map((s) => s.level);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
    expect(levels[0]).toBe(1);
    expect(levels[levels.length - 1]).toBe(3);
  });

  it('every story has 8-12 fully translated sentences', () => {
    for (const story of STORIES) {
      expect(story.sentences.length).toBeGreaterThanOrEqual(8);
      expect(story.sentences.length).toBeLessThanOrEqual(12);
      expect(story.titleKo && story.titleEn && story.titleBn).toBeTruthy();
      for (const sentence of story.sentences) {
        expect(sentence.ko).toMatch(/[가-힣]/);
        expect(sentence.en.length).toBeGreaterThan(3);
        expect(sentence.bn).toMatch(/[ঀ-৿]/);
        for (const word of sentence.vocab) {
          expect(sentence.ko).toContain(word.ko);
          expect(word.en && word.bn).toBeTruthy();
        }
      }
    }
  });

  it('every story has 3-4 valid comprehension questions', () => {
    for (const story of STORIES) {
      expect(story.questions.length).toBeGreaterThanOrEqual(3);
      expect(story.questions.length).toBeLessThanOrEqual(4);
      for (const question of story.questions) {
        expect(question.options.length).toBeGreaterThanOrEqual(3);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
        expect(question.qEn && question.qBn && question.explainEn && question.explainBn).toBeTruthy();
      }
    }
  });

  it('glossary is unique and in reading order', () => {
    const story = STORIES[0];
    const glossary = storyGlossary(story);
    expect(new Set(glossary.map((w) => w.ko)).size).toBe(glossary.length);
    expect(glossary[0].ko).toBe('학생');
  });

  it('getStory finds by id and returns null otherwise', () => {
    expect(getStory('momo-the-cat')?.titleEn).toContain('Momo');
    expect(getStory('nope')).toBeNull();
  });
});

describe('grading and XP', () => {
  const story = STORIES[0];

  it('grades answers, counting blanks as wrong', () => {
    const allRight = story.questions.map((question) => question.answer);
    expect(gradeStory(story, allRight)).toMatchObject({ correct: story.questions.length });
    expect(gradeStory(story, [null, null, null, null]).correct).toBe(0);
    const mixed = [...allRight];
    mixed[0] = (mixed[0] + 1) % story.questions[0].options.length;
    const grade = gradeStory(story, mixed);
    expect(grade.correct).toBe(story.questions.length - 1);
    expect(grade.results[0]).toBe(false);
  });

  it('first completion pays base + per-correct, capped at 50', () => {
    expect(storyXp(story, 4, null)).toBe(15 + 20);
    const hard = STORIES[STORIES.length - 1];
    expect(storyXp(hard, 4, null)).toBe(45);
    expect(storyXp(hard, 99, null)).toBe(50);
  });

  it('repeats only pay for improvement, so XP cannot be farmed', () => {
    expect(storyXp(story, 4, 4)).toBe(0);
    expect(storyXp(story, 2, 4)).toBe(0);
    expect(storyXp(story, 4, 2)).toBe(10);
  });
});

describe('story progress storage', () => {
  it('keys progress per user with a guest scope', () => {
    expect(storyStorageKey('user-1')).toBe('hangul60:stories:user-1');
    expect(storyStorageKey(null)).toBe('hangul60:stories:guest');
    expect(storyStorageKey(undefined)).toBe('hangul60:stories:guest');
  });

  it('parses defensively and drops unknown/malformed entries', () => {
    expect(parseStoryProgress(null)).toEqual({});
    expect(parseStoryProgress('not json')).toEqual({});
    const parsed = parseStoryProgress(
      JSON.stringify({
        'minjun-morning': { best: 3, total: 4, completions: 2, completedAt: '2026-12-16' },
        'unknown-story': { best: 4, total: 4 },
        'at-the-market': { best: 'x' },
      }),
    );
    expect(Object.keys(parsed)).toEqual(['minjun-morning']);
    expect(parsed['minjun-morning'].best).toBe(3);
  });

  it('records completions keeping the best score', () => {
    const story = STORIES[1];
    let progress = recordStoryCompletion({}, story, 2, new Date('2026-12-16T00:00:00Z'));
    progress = recordStoryCompletion(progress, story, 4, new Date('2026-12-17T00:00:00Z'));
    progress = recordStoryCompletion(progress, story, 1, new Date('2026-12-18T00:00:00Z'));
    expect(progress[story.id]).toMatchObject({ best: 4, total: 4, completions: 3 });
    expect(storiesCompletedCount(progress)).toBe(1);
  });
});
