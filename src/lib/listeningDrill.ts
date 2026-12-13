import type { ListeningOption, ListeningSet } from '../data/minimalPairs';

export interface DrillRound {
  id: string;
  set: ListeningSet;
  target: ListeningOption;
  options: ListeningOption[];
}

/** Fisher-Yates shuffle. A random source can be injected so tests stay deterministic. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Builds a listening drill from the available minimal-pair sets. Sets are
 * shuffled, and a set is only repeated when the pool runs out (so 10 rounds
 * from 12 sets never repeat).
 */
export function buildDrill(
  sets: readonly ListeningSet[],
  count = 10,
  random: () => number = Math.random,
): DrillRound[] {
  if (sets.length === 0) return [];
  const total = Math.max(1, Math.floor(count));
  const rounds: DrillRound[] = [];
  let pool: ListeningSet[] = [];
  let previous: string | null = null;

  for (let index = 0; index < total; index++) {
    if (pool.length === 0) pool = shuffle(sets, random);
    let next = pool.shift() as ListeningSet;
    // Avoid two rounds in a row from the same set while another set is available.
    if (next.id === previous && pool.length > 0) {
      pool.push(next);
      next = pool.shift() as ListeningSet;
    }
    previous = next.id;

    const options = next.options;
    const pick = Math.min(options.length - 1, Math.max(0, Math.floor(random() * options.length)));
    rounds.push({
      id: `${next.id}-${index}`,
      set: next,
      target: options[pick],
      options: shuffle(options, random),
    });
  }

  return rounds;
}
