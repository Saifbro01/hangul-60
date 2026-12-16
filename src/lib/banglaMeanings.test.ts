import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';

// Audit guard: vocab `bangla` must be a meaning, not a transliteration of
// the Korean pronunciation (e.g. 타다 was 'তাদা', now 'ওঠা / চড়া').
// Single jamo letters are exempt: there the Bangla field shows the sound.
const KNOWN_TRANSLITERATIONS = ['তাদা','নামু','বাদা','গাসু','জাদা','গাবাং','হাকসেং','চিংগু','মুল','বাপ','চেক','জিপ','সাগওয়া','হাকগ্যো','কোপি','গিমচি','উইউ','হানা','দুল','সেত','নেত','দাসত','গাজোক','আবোজি','নুনা','দংসেং','আদুল','ত্তাল','হানগুক','মিগুক','ইলবন','জুংগুক','ইন্দো','হানগুগো','ইয়ংগো','বেংগোরো','ইলকদা','মোকদা','মাশিদা','বোদা','গংবুহাদা','ইগত','গুগত','জোগত','মাশিতদা','জেমিইতদা','চাগাপদা','নালশি','জোতা','গাগে','কিউদা','জাকদা','ইয়ংহোয়া','উমাক','দিউতদা','মানাদা','গাদা','সাদা'];
describe('bangla meanings audit', () => {
  it('no vocab bangla field is a known transliteration', () => {
    const bad: string[] = [];
    for (const lesson of LESSONS) for (const v of lesson.vocabulary) {
      if (KNOWN_TRANSLITERATIONS.includes(v.bangla.trim())) bad.push(`${v.korean}=${v.bangla}`);
    }
    expect(bad).toEqual([]);
  });
  it('타다 means to get on / ride in Bangla', () => {
    const tada = LESSONS.flatMap(l=>l.vocabulary).filter(v=>v.korean==='타다');
    expect(tada.length).toBeGreaterThan(0);
    for (const v of tada) expect(v.bangla).toContain('ওঠা');
  });
});
