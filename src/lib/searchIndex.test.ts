import { describe, expect, it } from 'vitest';
import { SEARCH_INDEX, buildSearchIndex, searchEntries } from './searchIndex';
import { translate } from './i18n';

describe('search index', () => {
  it('indexes pages, lessons and each vocabulary word once', () => {
    const index = buildSearchIndex();
    const pages = index.filter((entry) => entry.kind === 'page');
    const lessons = index.filter((entry) => entry.kind === 'lesson');
    const words = index.filter((entry) => entry.kind === 'word');

    expect(pages.length).toBeGreaterThanOrEqual(15);
    expect(lessons).toHaveLength(60);
    expect(words.length).toBeGreaterThan(300);
    expect(new Set(words.map((entry) => entry.title)).size).toBe(words.length);
    expect(lessons[0].to).toBe('/learn/1');
  });

  it('finds a lesson by its day number', () => {
    const results = searchEntries(SEARCH_INDEX, 'Day 12');
    expect(results[0].kind).toBe('lesson');
    expect(results[0].to).toBe('/learn/12');
  });

  it('finds a word by English meaning', () => {
    const results = searchEntries(SEARCH_INDEX, 'water');
    expect(results.some((entry) => entry.kind === 'word' && entry.title === '물')).toBe(true);
  });

  it('finds a word by its Bangla spelling', () => {
    // Lesson vocabulary stores Bangla as a transliteration (물 -> মুল).
    const results = searchEntries(SEARCH_INDEX, 'মুল');
    expect(results.some((entry) => entry.kind === 'word' && entry.title === '물')).toBe(true);
  });

  it('finds pages by their Bangla name', () => {
    const results = searchEntries(SEARCH_INDEX, translate('bn', 'Settings'));
    expect(results[0].title).toBe('Settings');
  });

  it('prefers an exact title over a haystack match', () => {
    const results = searchEntries(SEARCH_INDEX, 'certificate');
    expect(results[0].title).toBe('Certificate');
    expect(results[0].to).toBe('/certificate');
  });

  it('returns nothing for an empty or unknown query', () => {
    expect(searchEntries(SEARCH_INDEX, '   ')).toEqual([]);
    expect(searchEntries(SEARCH_INDEX, 'zzzzzz')).toEqual([]);
  });

  it('calls the dashboard Home and keeps the share card in Profile', () => {
    const home = SEARCH_INDEX.find((entry) => entry.id === 'page-dashboard');
    expect(home?.title).toBe('Home');
    expect(home?.to).toBe('/dashboard');
    expect(translate('bn', 'Home')).toBe('হোম');
    expect(searchEntries(SEARCH_INDEX, 'হোম')[0]?.to).toBe('/dashboard');
    const share = SEARCH_INDEX.find((entry) => entry.id === 'page-share-card');
    expect(share?.to).toBe('/profile');
  });

  it('caps the number of results', () => {
    expect(searchEntries(SEARCH_INDEX, 'a', 4)).toHaveLength(4);
  });
});
