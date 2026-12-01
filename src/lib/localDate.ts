// Calendar dates are computed from the student's LOCAL clock (not UTC),
// so a lesson done at 00:30 in Dhaka counts for that Dhaka day.

export function localDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return localDateKey(new Date(y, m - 1, d + n));
}

/** Consecutive days with activity, counting back from today.
 *  If today has no activity yet, the streak is still alive if yesterday was active. */
export function currentStreak(activeDays: Set<string>, today: string = localDateKey()): number {
  let cursor = activeDays.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (activeDays.has(cursor)) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** Returns consecutive calendar keys ending today, oldest first. */
export function recentLocalDateKeys(count: number, today: string = localDateKey()): string[] {
  return Array.from({ length: Math.max(0, count) }, (_, index) => addDays(today, index - Math.max(0, count) + 1));
}
