// Compares what the browser HEARD with the target text, word by word.
// This is text matching only. It is NOT a true pronunciation score (the
// browser gives us a transcript, not audio analysis) and the UI says so.

export function normalizeKorean(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\s.,!?~'"“”‘’。、…·:;()[\]{}<>|/\\_-]/g, '')
    .toLowerCase();
}

/** Split a Hangul syllable into its jamo so near-misses (one jamo off)
 *  still earn partial credit instead of scoring zero for the syllable. */
export function decomposeHangul(text: string): string[] {
  const out: string[] = [];
  for (const ch of text.normalize('NFC')) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0xac00 && code <= 0xd7a3) {
      const s = code - 0xac00;
      const initial = Math.floor(s / 588);
      const medial = Math.floor((s % 588) / 28);
      const final = s % 28;
      out.push(`i${initial}`, `m${medial}`);
      if (final > 0) out.push(`f${final}`);
    } else {
      out.push(ch);
    }
  }
  return out;
}

function levenshtein<T>(a: readonly T[], b: readonly T[]): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[b.length];
}

/** Similarity 0–1 at jamo level: 안녕 vs 안녕하세요-style near misses and
 *  single-jamo errors score partially rather than all-or-nothing. */
export function textSimilarity(a: string, b: string): number {
  const ja = decomposeHangul(a);
  const jb = decomposeHangul(b);
  const n = Math.max(ja.length, jb.length);
  if (n === 0) return 1;
  return Math.max(0, 1 - levenshtein(ja, jb) / n);
}

export type WordStatus = 'correct' | 'close' | 'wrong';

export interface WordResult {
  /** Target word as displayed (original spacing/punctuation). */
  word: string;
  status: WordStatus;
  /** 0–1 similarity for this word. */
  score: number;
  /** The chunk of the transcript this word was matched against ('' if missing). */
  heard: string;
}

export interface SpeechAlignment {
  words: WordResult[];
  /** Overall 0–1, weighted by target word length, minus a small extra-word penalty. */
  score: number;
  extra: string;
}

function statusFor(score: number): WordStatus {
  if (score >= 0.92) return 'correct';
  if (score >= 0.55) return 'close';
  return 'wrong';
}

/**
 * Aligns target words against the recognised transcript. Korean recognisers
 * often return text with different (or no) spacing, so matching runs over
 * the space-stripped transcript: each target word may match a substring of
 * similar length, be skipped (missing), or transcript syllables may be
 * skipped (extra). Dynamic programming picks the best-scoring alignment.
 */
export function alignSpeech(recognized: string, target: string): SpeechAlignment {
  const pairs = target
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => ({ word, norm: normalizeKorean(word) }))
    .filter((p) => p.norm.length > 0);
  const displayWords = pairs.map((p) => p.word);
  const targetWords = pairs.map((p) => p.norm);
  const heard = normalizeKorean(recognized);

  if (targetWords.length === 0) return { words: [], score: heard ? 0 : 1, extra: heard };
  if (!heard) {
    return {
      words: displayWords.map((word) => ({ word, status: 'wrong' as const, score: 0, heard: '' })),
      score: 0,
      extra: '',
    };
  }

  const W = targetWords.length;
  const H = heard.length;
  // dp[i][j] = best total (sum of wordScore*wordLen) matching first i words
  // against first j heard syllables.
  const dp: number[][] = Array.from({ length: W + 1 }, () => new Array(H + 1).fill(-Infinity));
  const choice: string[][] = Array.from({ length: W + 1 }, () => new Array(H + 1).fill(''));
  dp[0][0] = 0;
  for (let i = 0; i <= W; i++) {
    for (let j = 0; j <= H; j++) {
      const cur = dp[i][j];
      if (cur === -Infinity) continue;
      // Skip a heard syllable (extra word/sound): small penalty.
      if (j < H && cur - 0.35 > dp[i][j + 1]) {
        dp[i][j + 1] = cur - 0.35;
        choice[i][j + 1] = `extra:${i}:${j}`;
      }
      if (i >= W) continue;
      const word = targetWords[i];
      // Skip target word (missing): earns nothing.
      if (cur > dp[i + 1][j]) {
        dp[i + 1][j] = cur;
        choice[i + 1][j] = `skip:${i}:${j}`;
      }
      // Match target word against a substring of similar length.
      const minLen = Math.max(1, word.length - 2);
      const maxLen = Math.min(H - j, word.length + 2);
      for (let len = minLen; len <= maxLen; len++) {
        const chunk = heard.slice(j, j + len);
        const sim = textSimilarity(chunk, word);
        const value = cur + sim * word.length;
        if (value > dp[i + 1][j + len]) {
          dp[i + 1][j + len] = value;
          choice[i + 1][j + len] = `match:${i}:${j}:${len}`;
        }
      }
    }
  }

  // Backtrack from the best end state.
  let bestJ = 0;
  for (let j = 1; j <= H; j++) if (dp[W][j] > dp[W][bestJ]) bestJ = j;
  const results: WordResult[] = displayWords.map((word) => ({
    word,
    status: 'wrong' as const,
    score: 0,
    heard: '',
  }));
  const extraChars: string[] = [];
  let i = W;
  let j = bestJ;
  // Trailing heard syllables beyond bestJ are extra.
  for (let k = H - 1; k >= bestJ; k--) extraChars.unshift(heard[k]);
  while (i > 0 || j > 0) {
    const step = choice[i][j];
    if (!step) break;
    const [kind, pi, pj, len] = step.split(':');
    const prevI = Number(pi);
    const prevJ = Number(pj);
    if (kind === 'match') {
      const chunk = heard.slice(prevJ, prevJ + Number(len));
      const sim = textSimilarity(chunk, targetWords[prevI]);
      results[prevI] = {
        word: displayWords[prevI],
        status: statusFor(sim),
        score: sim,
        heard: chunk,
      };
    } else if (kind === 'extra') {
      extraChars.unshift(heard[prevJ]);
    }
    i = prevI;
    j = prevJ;
  }

  const totalLen = targetWords.reduce((sum, w) => sum + w.length, 0) || 1;
  const earned = results.reduce(
    (sum, r, idx) => sum + r.score * (targetWords[idx]?.length ?? 0),
    0,
  );
  const extraPenalty = Math.min(0.15, extraChars.length * 0.03);
  const score = Math.max(0, Math.min(1, earned / totalLen - extraPenalty));
  return { words: results, score, extra: extraChars.join('') };
}

/** Picks the recogniser alternative that best matches the target. */
export function bestAlignment(alternatives: readonly string[], target: string): {
  alignment: SpeechAlignment;
  transcript: string;
} {
  const candidates = alternatives.length > 0 ? alternatives : [''];
  let best = { alignment: alignSpeech(candidates[0], target), transcript: candidates[0] };
  for (const alt of candidates.slice(1)) {
    const alignment = alignSpeech(alt, target);
    if (alignment.score > best.alignment.score) best = { alignment, transcript: alt };
  }
  return best;
}

export interface SpeechFeedback {
  level: 'match' | 'close' | 'different';
  score: number; // 0–1
  message: string;
  words: WordResult[];
}

export function compareSpeech(recognized: string, target: string): SpeechFeedback {
  const { alignment } = bestAlignment([recognized], target);
  const { score, words } = alignment;
  if (score >= 0.92) {
    return {
      level: 'match',
      score,
      words,
      message:
        'The recognized text matches the target. This only checks what the browser heard, not how well you pronounced it.',
    };
  }
  if (score >= 0.55) {
    return {
      level: 'close',
      score,
      words,
      message: 'Close. Some syllables differ. Listen to the model again and retry.',
    };
  }
  return {
    level: 'different',
    score,
    words,
    message: 'The recognized text is quite different from the target. Check the model audio and try again.',
  };
}
