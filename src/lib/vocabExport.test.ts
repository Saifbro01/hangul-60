import { describe, expect, it } from 'vitest';
import type { Vocab } from '../types';
import { bookmarksToAnkiTsv, bookmarksToCsv, csvCell, savedWordsFilename } from './vocabExport';

const words: Vocab[] = [
  { korean: '안녕', romanization: 'annyeong', bangla: 'হ্যালো', english: 'hello' },
  { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', english: 'apple, fruit' },
];

describe('vocabExport', () => {
  it('quotes only cells that need it', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });

  it('builds a CSV with one header and one row per word', () => {
    const csv = bookmarksToCsv(words);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('Korean,Romanization,Bangla,English');
    expect(lines[1]).toBe('안녕,annyeong,হ্যালো,hello');
    expect(lines[2]).toContain('"apple, fruit"');
  });

  it('builds a two-column Anki file with an import header', () => {
    const tsv = bookmarksToAnkiTsv(words).split('\n');
    expect(tsv[0]).toBe('#separator:tab');
    expect(tsv[1]).toBe('#html:false');
    expect(tsv[2]).toBe('안녕\tহ্যালো · hello · [annyeong]');
    expect(tsv).toHaveLength(4);
  });

  it('uses a sensible filename per format', () => {
    expect(savedWordsFilename('saved-words', '2026-12-09')).toBe('hangul60-saved-words-2026-12-09.csv');
    expect(savedWordsFilename('anki', '2026-12-09')).toBe('hangul60-anki-2026-12-09.txt');
    expect(savedWordsFilename('mistakes-anki', '2026-12-09')).toBe('hangul60-mistakes-anki-2026-12-09.txt');
  });
});
