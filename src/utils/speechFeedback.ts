// Compares what the browser HEARD with the target text.
// This is text matching only. It is NOT a pronunciation score and must never be presented as one.

export function normalizeKorean(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\s.,!?~'"“”‘’。、]/g, '')
    .toLowerCase();
}

function levenshtein(a: string, b: string): number {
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

export function textSimilarity(a: string, b: string): number {
  const n = Math.max(a.length, b.length);
  if (n === 0) return 1;
  return 1 - levenshtein(a, b) / n;
}

export interface SpeechFeedback {
  level: 'match' | 'close' | 'different';
  score: number; // 0–1 text similarity
  message: string;
}

export function compareSpeech(recognized: string, target: string): SpeechFeedback {
  const r = normalizeKorean(recognized);
  const t = normalizeKorean(target);
  const score = textSimilarity(r, t);
  if (score === 1) {
    return {
      level: 'match',
      score,
      message:
        'The recognized text matches the target. This only checks what the browser heard, not how well you pronounced it.',
    };
  }
  if (score >= 0.6) {
    return {
      level: 'close',
      score,
      message: 'Close. Some syllables differ. Listen to the model again and retry.',
    };
  }
  return {
    level: 'different',
    score,
    message: 'The recognized text is quite different from the target. Check the model audio and try again.',
  };
}
