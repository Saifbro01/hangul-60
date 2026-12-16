import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PET_NAME,
  PET_CHANGE_COST,
  PET_SPECIES,
  canChoosePet,
  choosePetSpecies,
  cleanPetName,
  mergePet,
  parsePet,
  petChoicePrompt,
  petHappiness,
  petMood,
  petNameOf,
  petSpeciesOf,
  petStage,
  renamePet,
} from './pet';
import { spendXp, spendableXp } from './rewards';
import { REWARD_ITEMS } from './rewards';
import { TOUR_STEPS } from './tour';
import { emptyState, mergeStates, validateImport } from '../utils/progressState';

const TODAY = '2026-12-16';

describe('pet name', () => {
  it('defaults to Horangi', () => {
    expect(DEFAULT_PET_NAME).toBe('Horangi');
    expect(petNameOf(emptyState())).toBe('Horangi');
    expect(petNameOf({ ...emptyState(), pet: undefined })).toBe('Horangi');
  });

  it('renames, trims and caps the name', () => {
    const renamed = renamePet(emptyState(), '  Koko   Tiger  ', '2026-12-16T00:00:00.000Z');
    expect(petNameOf(renamed)).toBe('Koko Tiger');
    expect(renamed.pet?.updatedAt).toBe('2026-12-16T00:00:00.000Z');
    expect(cleanPetName('x'.repeat(40))).toHaveLength(24);
    expect(cleanPetName('   ')).toBe('Horangi');
    expect(petNameOf(renamePet(renamed, ''))).toBe('Horangi');
  });

  it('merge keeps the newest rename', () => {
    const older = { name: 'Koko', updatedAt: '2026-12-01T00:00:00.000Z' };
    const newer = { name: 'Mochi', updatedAt: '2026-12-10T00:00:00.000Z' };
    expect(mergePet(older, newer).name).toBe('Mochi');
    expect(mergePet(newer, older).name).toBe('Mochi');
    expect(mergePet(undefined, older).name).toBe('Koko');
    expect(mergePet(undefined, undefined).name).toBe('Horangi');

    const a = renamePet(emptyState(), 'Koko', '2026-12-01T00:00:00.000Z');
    const b = renamePet(emptyState(), 'Mochi', '2026-12-10T00:00:00.000Z');
    expect(petNameOf(mergeStates(a, b))).toBe('Mochi');
    expect(petNameOf(mergeStates(b, a))).toBe('Mochi');
  });

  it('survives export/import validation', () => {
    const state = renamePet(emptyState(), 'Bongbong', '2026-12-16T00:00:00.000Z');
    const imported = validateImport(JSON.parse(JSON.stringify(state)));
    expect(typeof imported).not.toBe('string');
    if (typeof imported !== 'string') expect(petNameOf(imported)).toBe('Bongbong');
    expect(parsePet(null).name).toBe('Horangi');
    expect(parsePet({ name: 42 }).name).toBe('Horangi');
    expect(parsePet({ name: '  Nabi ' }).name).toBe('Nabi');
  });
});

describe('pet mood and happiness', () => {
  it('happy when studied today, okay yesterday, sad after 2+ days', () => {
    expect(petMood(new Set([TODAY]), TODAY)).toBe('happy');
    expect(petMood(new Set(['2026-12-15']), TODAY)).toBe('okay');
    expect(petMood(new Set(['2026-12-14']), TODAY)).toBe('sad');
    expect(petMood(new Set(['2026-12-01']), TODAY)).toBe('sad');
    expect(petMood(new Set(), TODAY)).toBe('new');
  });

  it('happiness eases down with the gap', () => {
    expect(petHappiness(new Set([TODAY]), TODAY)).toBe(100);
    expect(petHappiness(new Set(['2026-12-15']), TODAY)).toBe(70);
    expect(petHappiness(new Set(), TODAY)).toBe(60);
    const twoDays = petHappiness(new Set(['2026-12-14']), TODAY);
    const tenDays = petHappiness(new Set(['2026-12-06']), TODAY);
    expect(twoDays).toBeLessThan(70);
    expect(tenDays).toBeLessThan(twoDays);
    expect(petHappiness(new Set(['2026-01-01']), TODAY)).toBeGreaterThanOrEqual(15);
  });
});

describe('pet growth', () => {
  it('grows baby → young → strong → royal by lessons or XP', () => {
    expect(petStage(0, 0)).toBe('baby');
    expect(petStage(6, 499)).toBe('baby');
    expect(petStage(7, 0)).toBe('young');
    expect(petStage(0, 500)).toBe('young');
    expect(petStage(30, 0)).toBe('strong');
    expect(petStage(0, 2000)).toBe('strong');
    expect(petStage(60, 0)).toBe('royal');
    expect(petStage(0, 3500)).toBe('royal');
  });
});

describe('mascot rename', () => {
  it('no visible Saif mascot strings in shop items or tour', () => {
    for (const item of REWARD_ITEMS) {
      expect(item.name).not.toMatch(/Saif/);
      expect(item.description).not.toMatch(/Saif/);
    }
    for (const step of TOUR_STEPS) {
      expect(step.title).not.toMatch(/Saif/);
      expect(step.body).not.toMatch(/Saif/);
    }
    expect(TOUR_STEPS[0].title).toContain('Horangi');
  });
});

describe('pet choice and spendable XP', () => {
  it('offers six animals with Korean default names, tiger first', () => {
    expect(PET_SPECIES).toHaveLength(6);
    expect(PET_SPECIES[0]).toMatchObject({ id: 'tiger', defaultName: 'Horangi', korean: '호랑이' });
    expect(PET_SPECIES.map((s) => s.id)).toEqual(['tiger', 'cat', 'dog', 'rabbit', 'panda', 'fox']);
    for (const s of PET_SPECIES) expect(s.korean.length).toBeGreaterThan(0);
  });

  it('first choice is free, even confirming the default tiger', () => {
    const cat = choosePetSpecies(emptyState(), 'cat', 0);
    expect(petSpeciesOf(cat)).toBe('cat');
    expect(petNameOf(cat)).toBe('Goyangi');
    expect(cat.pet?.chosen).toBe(true);
    expect(spendableXp(cat, 0)).toBe(0);

    const tiger = choosePetSpecies(emptyState(), 'tiger', 0);
    expect(tiger.pet?.chosen).toBe(true);
    expect(petNameOf(tiger)).toBe('Horangi');
  });

  it('changing pet later costs spendable XP, lifetime untouched', () => {
    const chosen = choosePetSpecies(emptyState(), 'cat', 1000);
    const changed = choosePetSpecies(chosen, 'fox', 1000);
    expect(petSpeciesOf(changed)).toBe('fox');
    expect(petNameOf(changed)).toBe('Yeou');
    expect(spendableXp(changed, 1000)).toBe(1000 - PET_CHANGE_COST);
    // Same pet again: no charge.
    expect(choosePetSpecies(changed, 'fox', 1000)).toBe(changed);
  });

  it('refuses a pet change with insufficient spendable XP', () => {
    const chosen = choosePetSpecies(emptyState(), 'cat', 100);
    expect(canChoosePet(chosen, 'dog', 100)).toBe(false);
    expect(choosePetSpecies(chosen, 'dog', 100)).toBe(chosen);
    // Lifetime high but already spent: still refused.
    const spent = spendXp(chosen, 800, 1000)!;
    expect(spendableXp(spent, 1000)).toBe(200);
    expect(choosePetSpecies(spent, 'dog', 1000)).toBe(spent);
  });

  it('custom name survives a species change; spendable merge keeps max spent', () => {
    let state = choosePetSpecies(emptyState(), 'cat', 1000);
    state = renamePet(state, 'Mochi');
    state = choosePetSpecies(state, 'rabbit', 1000);
    expect(petNameOf(state)).toBe('Mochi');
    expect(petSpeciesOf(state)).toBe('rabbit');

    const a = spendXp(emptyState(), 300, 1000)!;
    const b = spendXp(emptyState(), 100, 1000)!;
    expect(spendableXp(mergeStates(a, b), 1000)).toBe(700);
    expect(spendableXp(mergeStates(b, a), 1000)).toBe(700);
    const imported = validateImport(JSON.parse(JSON.stringify(state)));
    if (typeof imported !== 'string') {
      expect(petSpeciesOf(imported)).toBe('rabbit');
      expect(spendableXp(imported, 1000)).toBe(1000 - PET_CHANGE_COST);
    } else {
      throw new Error(imported);
    }
  });

  it('tapping only prompts: first choice free, change costs, own pet needs no prompt', () => {
    // First choice: prompt is free and affordable with 0 XP; state unchanged
    // until confirm (choosePetSpecies) runs.
    const fresh = emptyState();
    expect(petChoicePrompt(fresh, 'rabbit', 0)).toEqual({
      species: 'rabbit',
      cost: 0,
      isFirstChoice: true,
      affordable: true,
      shortfall: 0,
    });
    expect(petSpeciesOf(fresh)).toBe('tiger');
    expect(fresh.pet?.chosen).toBe(false);

    // After choosing, tapping another animal prompts for the change cost.
    const chosen = choosePetSpecies(fresh, 'rabbit', 1000);
    expect(petChoicePrompt(chosen, 'tiger', 1000)).toEqual({
      species: 'tiger',
      cost: PET_CHANGE_COST,
      isFirstChoice: false,
      affordable: true,
      shortfall: 0,
    });
    // Tapping the current pet: nothing to confirm, no charge.
    expect(petChoicePrompt(chosen, 'rabbit', 1000)).toBeNull();
  });

  it('prompt reports the shortfall when a change is unaffordable', () => {
    const chosen = choosePetSpecies(emptyState(), 'rabbit', 100);
    expect(petChoicePrompt(chosen, 'tiger', 100)).toEqual({
      species: 'tiger',
      cost: PET_CHANGE_COST,
      isFirstChoice: false,
      affordable: false,
      shortfall: PET_CHANGE_COST - 100,
    });
    // Confirming anyway (should be disabled in UI) still refuses in logic.
    expect(choosePetSpecies(chosen, 'tiger', 100)).toBe(chosen);
  });

  it('spendXp refuses overdraft and never goes negative', () => {
    expect(spendXp(emptyState(), 500, 400)).toBeNull();
    const spent = spendXp(emptyState(), 400, 400)!;
    expect(spendableXp(spent, 400)).toBe(0);
    expect(spendXp(spent, 1, 400)).toBeNull();
  });
});

import { buyOrEquipPetItem, PET_SHOP_ITEMS } from './pet';
describe('pet shop', () => {
  it('buys outfit with spendable XP and equips, re-equip free', () => {
    const s0 = { ...emptyState(), pet: { name:'Horangi', species:'tiger' as const, chosen:true, updatedAt:null } };
    const s1 = buyOrEquipPetItem(s0 as never, 'pet-sunglasses', 1000);
    expect(s1.pet?.outfitId).toBe('pet-sunglasses');
    expect(s1.rewards?.spentXp).toBe(150);
    const s2 = buyOrEquipPetItem(s1, 'room-cozy', 1000);
    expect(s2.pet?.roomId).toBe('room-cozy');
    expect(s2.rewards?.spentXp).toBe(350);
    const s3 = buyOrEquipPetItem(s2, 'pet-sunglasses', 1000);
    expect(s3.rewards?.spentXp).toBe(350);
  });
  it('refuses when insufficient and has rooms+outfits, no food', () => {
    const s0 = { ...emptyState() } as never;
    expect(buyOrEquipPetItem(s0,'room-galaxy',100)).toBe(s0);
    expect(PET_SHOP_ITEMS.some(i=>i.kind==='room')).toBe(true);
    expect(PET_SHOP_ITEMS.some(i=>/food|feed/i.test(i.nameEn))).toBe(false);
  });
});
