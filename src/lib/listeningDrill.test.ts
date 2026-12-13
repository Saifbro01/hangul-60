import { describe, expect, it } from 'vitest';
import { LISTENING_SETS } from '../data/minimalPairs';
import { buildDrill, shuffle } from './listeningDrill';

/** Small deterministic generator so round order is reproducible in tests. */
function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return value / 2147483648;
  };
}

describe('buildDrill', () => {
  it('builds the requested number of rounds with the target among the options', () => {
    const rounds = buildDrill(LISTENING_SETS, 10, seeded(7));
    expect(rounds).toHaveLength(10);
    for (const round of rounds) {
      expect(round.options).toContain(round.target);
      expect(round.options).toHaveLength(round.set.options.length);
      expect(round.target.korean).toBeTruthy();
    }
  });

  it('does not repeat a set back-to-back when other sets are available', () => {
    const rounds = buildDrill(LISTENING_SETS, 10, seeded(3));
    for (let i = 1; i < rounds.length; i++) {
      expect(rounds[i].set.id).not.toBe(rounds[i - 1].set.id);
    }
  });

  it('is deterministic for a fixed random source', () => {
    const first = buildDrill(LISTENING_SETS, 10, seeded(11)).map((round) => round.target.korean);
    const second = buildDrill(LISTENING_SETS, 10, seeded(11)).map((round) => round.target.korean);
    expect(first).toEqual(second);
  });

  it('keeps working when there are fewer sets than rounds', () => {
    const rounds = buildDrill(LISTENING_SETS.slice(0, 3), 10, seeded(5));
    expect(rounds).toHaveLength(10);
    expect(new Set(rounds.map((round) => round.set.id)).size).toBe(3);
  });

  it('returns an empty drill without sets', () => {
    expect(buildDrill([], 10)).toEqual([]);
  });
});

describe('shuffle', () => {
  it('keeps every item and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const output = shuffle(input, seeded(1));
    expect(output).toHaveLength(5);
    expect([...output].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
