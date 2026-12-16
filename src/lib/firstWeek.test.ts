import { describe, expect, it } from 'vitest';
import {
  hintForAnswer,
  isFirstWeekDay,
  milestoneForDay,
  showEasyStart,
} from './firstWeek';

describe('first week gating', () => {
  it('covers Days 1-7 only', () => {
    expect(isFirstWeekDay(1)).toBe(true);
    expect(isFirstWeekDay(7)).toBe(true);
    expect(isFirstWeekDay(8)).toBe(false);
    expect(isFirstWeekDay(0)).toBe(false);
  });


  it('celebrates Days 1, 3 and 7 only', () => {
    expect(milestoneForDay(1)).toBe(1);
    expect(milestoneForDay(3)).toBe(3);
    expect(milestoneForDay(7)).toBe(7);
    expect(milestoneForDay(2)).toBeNull();
    expect(milestoneForDay(14)).toBeNull();
  });

  it('shows easy start only inside week 1', () => {
    expect(showEasyStart(1, 0)).toBe(true);
    expect(showEasyStart(7, 6)).toBe(true);
    expect(showEasyStart(8, 7)).toBe(false);
    expect(showEasyStart(30, 29)).toBe(false);
  });

  it('hints reveal only the first character', () => {
    expect(hintForAnswer('안녕하세요')).toBe('안····');
    expect(hintForAnswer('hello')).toBe('h····');
    expect(hintForAnswer('가')).toBe('·');
    expect(hintForAnswer('  ')).toBe('');
  });
});
