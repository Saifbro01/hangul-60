import type { Vocab } from '../types';

/** CSV cell: quote when the value contains a comma, quote or newline. */
export function csvCell(value: string): string {
  const text = value ?? '';
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Excel-friendly CSV (UTF-8 BOM is added by the download helper). */
export function bookmarksToCsv(words: Vocab[]): string {
  const header = ['Korean', 'Romanization', 'Bangla', 'English'];
  const rows = words.map((word) => [word.korean, word.romanization, word.bangla, word.english].map(csvCell).join(','));
  return [header.join(','), ...rows].join('\r\n');
}

/**
 * Anki text import. Two columns keep the import dead simple:
 * front = Korean, back = Bangla · English · romanization.
 */
export function bookmarksToAnkiTsv(words: Vocab[]): string {
  const lines = ['#separator:tab', '#html:false'];
  for (const word of words) {
    const back = [word.bangla, word.english, word.romanization ? `[${word.romanization}]` : '']
      .filter(Boolean)
      .join(' · ')
      .replace(/[\t\r\n]+/g, ' ');
    lines.push(`${word.korean.replace(/[\t\r\n]+/g, ' ')}\t${back}`);
  }
  return lines.join('\n');
}

export function downloadTextFile(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function savedWordsFilename(prefix: string, today: string): string {
  return `hangul60-${prefix}-${today}.${prefix.includes('anki') ? 'txt' : 'csv'}`;
}
