import { describe, expect, it } from 'vitest';
import { DRAMA_SCENES, dramaXp } from './drama';
describe('drama',()=>{
 it('original scenes with bilingual lines and quiz',()=>{
  expect(DRAMA_SCENES.length).toBeGreaterThanOrEqual(6);
  for(const s of DRAMA_SCENES){expect(s.lines.length).toBeGreaterThanOrEqual(5);expect(s.quiz.length).toBeGreaterThanOrEqual(1);
   for(const l of s.lines){expect(l.ko&&l.en&&l.bn).toBeTruthy();}
   for(const q of s.quiz){expect(q.answer).toBeLessThan(q.optionsEn.length);}}
 });
 it('caps XP',()=>{expect(dramaXp(9)).toBe(30);expect(dramaXp(1)).toBe(10);});
});
