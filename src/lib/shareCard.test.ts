import { describe, expect, it } from 'vitest';
import {
  SITE_URL,
  buildShareCardData,
  facebookShareUrl,
  levelForLessons,
  shareCardFilename,
  shareCardText,
} from './shareCard';

describe('levelForLessons', () => {
  it('rises with lessons completed', () => {
    expect(levelForLessons(0).level).toBe(1);
    expect(levelForLessons(14).level).toBe(1);
    expect(levelForLessons(15).level).toBe(2);
    expect(levelForLessons(30).level).toBe(3);
    expect(levelForLessons(45).level).toBe(4);
    expect(levelForLessons(60).level).toBe(5);
    expect(levelForLessons(60).levelLabelEn).toContain('TOPIK I');
    expect(levelForLessons(60).levelLabelBn.length).toBeGreaterThan(0);
  });
});

describe('buildShareCardData', () => {
  it('computes percent and level from progress', () => {
    const data = buildShareCardData({ name: 'Saif', streak: 12, xp: 3456, lessonsDone: 30 });
    expect(data).toMatchObject({
      name: 'Saif',
      streak: 12,
      xp: 3456,
      lessonsDone: 30,
      totalLessons: 60,
      percent: 50,
      level: 3,
    });
  });

  it('clamps nonsense values and falls back for an empty name', () => {
    const data = buildShareCardData({ name: '   ', streak: -4, xp: Number.NaN, lessonsDone: 999 });
    expect(data.name).toBe('Learner');
    expect(data.streak).toBe(0);
    expect(data.xp).toBe(0);
    expect(data.lessonsDone).toBe(60);
    expect(data.percent).toBe(100);
  });
});

describe('share text + links', () => {
  const data = buildShareCardData({ name: 'Saif', streak: 7, xp: 900, lessonsDone: 21 });

  it('English caption carries stats and the site link', () => {
    const text = shareCardText(data, 'en');
    expect(text).toContain('21/60');
    expect(text).toContain('7-day streak');
    expect(text).toContain('900 XP');
    expect(text).toContain(SITE_URL);
  });

  it('Bangla caption carries stats and the site link', () => {
    const text = shareCardText(data, 'bn');
    expect(text).toContain('21/60');
    expect(text).toContain('স্ট্রিক');
    expect(text).toContain(SITE_URL);
  });

  it('Facebook sharer URL encodes the site link only', () => {
    expect(facebookShareUrl()).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_URL)}`,
    );
    expect(facebookShareUrl()).not.toContain('Saif');
  });

  it('download filename is dated', () => {
    expect(shareCardFilename(new Date('2026-12-16T10:00:00Z'))).toBe(
      'hangul60-progress-2026-12-16.png',
    );
  });
});
