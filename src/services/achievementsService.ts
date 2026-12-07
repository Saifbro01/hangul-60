import { supabase } from '../lib/supabase';

/** Achievement rows already stored for this student, keyed by achievement id. */
export async function fetchAchievementDates(userId: string): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data, error } = await supabase
    .from('achievements')
    .select('achievement_type, unlocked_at')
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  const out: Record<string, string> = {};
  for (const row of data ?? []) {
    const type = (row as { achievement_type?: string }).achievement_type;
    const at = (row as { unlocked_at?: string }).unlocked_at;
    if (type && at) out[type] = at;
  }
  return out;
}

/**
 * Stores newly unlocked achievements. `ignoreDuplicates` makes this safe to
 * call on every visit: existing rows keep their original unlock time.
 */
export async function syncAchievements(userId: string, ids: string[]): Promise<void> {
  if (!supabase || ids.length === 0) return;
  const rows = ids.map((id) => ({ user_id: userId, achievement_type: id }));
  const { error } = await supabase
    .from('achievements')
    .upsert(rows, { onConflict: 'user_id,achievement_type', ignoreDuplicates: true });
  if (error) throw new Error(error.message);
}
