// The learner's pet — every learner's companion.
//
// The mascot is a pet the learner chooses (tiger by default, named
// Horangi — 호랑이, "tiger" in Korean) and can rename. Species + name live
// in ProgressState.pet so they travel with export/import and merge like
// the XP-shop rewards (per-user progress, no migration). Mood, happiness
// and growth are derived from existing activity/XP data: studying makes
// the pet happy. There is deliberately no feeding/food mechanic.

import type { PetSpecies, PetState, ProgressState } from '../types';
import { addDays } from './localDate';
import { spendXp, spendableXp } from './rewards';

export const DEFAULT_PET_NAME = 'Horangi';
export const PET_NAME_KOREAN = '호랑이';
export const PET_NAME_MAX = 24;

export interface PetSpeciesInfo {
  id: PetSpecies;
  /** English animal name; doubles as the i18n key. */
  animal: string;
  /** Default pet name for this animal (the Korean word for it). */
  defaultName: string;
  korean: string;
  banglaName: string;
}

export const PET_SPECIES: PetSpeciesInfo[] = [
  { id: 'tiger', animal: 'Tiger', defaultName: 'Horangi', korean: '호랑이', banglaName: 'হোরাঙি' },
  { id: 'cat', animal: 'Cat', defaultName: 'Goyangi', korean: '고양이', banglaName: 'গোয়াঙি' },
  { id: 'dog', animal: 'Dog', defaultName: 'Gangaji', korean: '강아지', banglaName: 'গাঙাজি' },
  { id: 'rabbit', animal: 'Rabbit', defaultName: 'Tokki', korean: '토끼', banglaName: 'তোক্কি' },
  { id: 'panda', animal: 'Panda', defaultName: 'Panda', korean: '판다', banglaName: 'পান্ডা' },
  { id: 'fox', animal: 'Fox', defaultName: 'Yeou', korean: '여우', banglaName: 'ইয়োউ' },
];

export function petSpeciesInfo(id: PetSpecies): PetSpeciesInfo {
  return PET_SPECIES.find((s) => s.id === id) ?? PET_SPECIES[0];
}

function isSpecies(raw: unknown): raw is PetSpecies {
  return PET_SPECIES.some((s) => s.id === raw);
}

export function emptyPet(): PetState {
  return { name: DEFAULT_PET_NAME, species: 'tiger', chosen: false, updatedAt: null };
}

/** Spendable-XP cost of changing pet after the free first choice. */
export const PET_CHANGE_COST = 300;

/** Clean a learner-typed pet name; empty/blank falls back to the default. */
export function cleanPetName(raw: string): string {
  const name = raw.trim().replace(/\s+/g, ' ').slice(0, PET_NAME_MAX).trim();
  return name || DEFAULT_PET_NAME;
}

export function petOf(state: ProgressState): PetState {
  const pet = state.pet;
  if (!pet || typeof pet.name !== 'string') return emptyPet();
  return {
    name: cleanPetName(pet.name),
    species: isSpecies(pet.species) ? pet.species : 'tiger',
    chosen: pet.chosen === true,
    ownedItems: pet.ownedItems?.filter((id) => typeof id === 'string'),
    outfitId: pet.outfitId ?? null,
    roomId: pet.roomId ?? null,
    updatedAt: pet.updatedAt ?? null,
  };
}

export function petSpeciesOf(state: ProgressState): PetSpecies {
  return petOf(state).species ?? 'tiger';
}

export function petNameOf(state: ProgressState): string {
  return petOf(state).name;
}

/** Rename the pet. No-op when the cleaned name is unchanged. */
export function renamePet(
  state: ProgressState,
  rawName: string,
  now = new Date().toISOString(),
): ProgressState {
  const name = cleanPetName(rawName);
  if (name === petNameOf(state) && state.pet) return state;
  return { ...state, pet: { ...petOf(state), name, updatedAt: now } };
}

/**
 * Choose a pet animal. The FIRST choice is free (the default tiger counts
 * as not yet chosen, so existing learners get one free pick). Changing
 * pet afterwards costs PET_CHANGE_COST spendable XP; with insufficient
 * balance the state is returned unchanged. If the pet still has a default
 * name it takes the new animal's Korean default name; a custom name is
 * kept. Lifetime XP is never reduced.
 */
export function choosePetSpecies(
  state: ProgressState,
  species: PetSpecies,
  lifetimeXp = 0,
  now = new Date().toISOString(),
): ProgressState {
  const pet = petOf(state);
  if (pet.chosen && pet.species === species) return state;
  let next = state;
  if (pet.chosen) {
    const paid = spendXp(state, PET_CHANGE_COST, lifetimeXp);
    if (!paid) return state;
    next = paid;
  }
  const isDefaultName = PET_SPECIES.some((s) => s.defaultName === pet.name);
  return {
    ...next,
    pet: {
      ...pet,
      species,
      chosen: true,
      name: isDefaultName ? petSpeciesInfo(species).defaultName : pet.name,
      updatedAt: now,
    },
  };
}

/** Can the learner afford a pet change right now? First choice is free. */
export function canChoosePet(state: ProgressState, species: PetSpecies, lifetimeXp: number): boolean {
  const pet = petOf(state);
  if (!pet.chosen || pet.species === species) return true;
  return spendableXp(state, lifetimeXp) >= PET_CHANGE_COST;
}

export interface PetChoicePrompt {
  species: PetSpecies;
  /** Spendable XP confirming will cost: 0 for the free first choice. */
  cost: number;
  isFirstChoice: boolean;
  affordable: boolean;
  /** Extra spendable XP still needed when not affordable. */
  shortfall: number;
}

/**
 * What tapping an animal should ask before anything changes. Tapping only
 * highlights the animal and shows this prompt; the pet (and any XP spend)
 * changes only when the learner confirms. Returns null when the tapped
 * animal already is their chosen pet — nothing to confirm.
 */
export function petChoicePrompt(
  state: ProgressState,
  species: PetSpecies,
  lifetimeXp: number,
): PetChoicePrompt | null {
  const pet = petOf(state);
  if (pet.chosen && pet.species === species) return null;
  const cost = pet.chosen ? PET_CHANGE_COST : 0;
  const balance = spendableXp(state, lifetimeXp);
  return {
    species,
    cost,
    isFirstChoice: !pet.chosen,
    affordable: balance >= cost,
    shortfall: Math.max(0, cost - balance),
  };
}

/** Merge two pet states: the most recent rename wins. */
export function mergePet(a?: PetState, b?: PetState): PetState {
  const norm = (x?: PetState): PetState =>
    x && typeof x.name === 'string'
      ? {
          name: cleanPetName(x.name),
          species: isSpecies(x.species) ? x.species : 'tiger',
          chosen: x.chosen === true,
          ownedItems: x.ownedItems?.filter((id) => typeof id === 'string'),
          outfitId: x.outfitId ?? null,
          roomId: x.roomId ?? null,
          updatedAt: x.updatedAt ?? null,
        }
      : emptyPet();
  const pa = norm(a);
  const pb = norm(b);
  const winner=(pb.updatedAt ?? '') > (pa.updatedAt ?? '') ? pb : pa;
  return { ...winner, ownedItems: [...new Set([...(pa.ownedItems??[]),...(pb.ownedItems??[])])] };
}

/** Validate an imported pet blob. */
export function parsePet(raw: unknown): PetState {
  if (!raw || typeof raw !== 'object') return emptyPet();
  const r = raw as Record<string, unknown>;
  return {
    name: typeof r.name === 'string' ? cleanPetName(r.name) : DEFAULT_PET_NAME,
    species: isSpecies(r.species) ? r.species : 'tiger',
    chosen: r.chosen === true,
    ownedItems: Array.isArray(r.ownedItems) ? r.ownedItems.filter((id): id is string => typeof id === 'string') : undefined,
    outfitId: typeof r.outfitId === 'string' ? r.outfitId : null,
    roomId: typeof r.roomId === 'string' ? r.roomId : null,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : null,
  };
}

export type PetMood = 'happy' | 'okay' | 'sad' | 'new';

/**
 * Mood from the last active study day: studied today = happy,
 * yesterday = okay, 2+ days ago = sad / missing you, never = new pet.
 */
export function petMood(activeDays: Set<string>, today: string): PetMood {
  if (activeDays.size === 0) return 'new';
  if (activeDays.has(today)) return 'happy';
  if (activeDays.has(addDays(today, -1))) return 'okay';
  return 'sad';
}

/** 0–100 happiness meter for the mood, easing down the longer the gap. */
export function petHappiness(activeDays: Set<string>, today: string): number {
  const mood = petMood(activeDays, today);
  if (mood === 'happy') return 100;
  if (mood === 'okay') return 70;
  if (mood === 'new') return 60;
  // Sad: 40 after two missed days, down to a floor of 15.
  let gap = 2;
  while (gap < 30 && !activeDays.has(addDays(today, -gap))) gap++;
  return Math.max(15, 50 - gap * 5);
}

export type PetStage = 'baby' | 'young' | 'strong' | 'royal';

/**
 * Growth stage from lessons completed (XP as an alternative path, so
 * practice-heavy learners still grow their pet).
 */
export function petStage(lessonsDone: number, lifetimeXp: number): PetStage {
  if (lessonsDone >= 60 || lifetimeXp >= 3500) return 'royal';
  if (lessonsDone >= 30 || lifetimeXp >= 2000) return 'strong';
  if (lessonsDone >= 7 || lifetimeXp >= 500) return 'young';
  return 'baby';
}

/** Next stage threshold hint, or null at the top stage. */
export function nextPetStage(stage: PetStage): { stage: PetStage; lessons: number } | null {
  if (stage === 'baby') return { stage: 'young', lessons: 7 };
  if (stage === 'young') return { stage: 'strong', lessons: 30 };
  if (stage === 'strong') return { stage: 'royal', lessons: 60 };
  return null;
}

/** Korean phrases the pet says when tapped; `meaning` is an i18n key. */
export const PET_PHRASES: { korean: string; meaning: string }[] = [
  { korean: '안녕하세요!', meaning: 'Hello!' },
  { korean: '화이팅!', meaning: 'You can do it!' },
  { korean: '잘했어요!', meaning: 'Well done!' },
  { korean: '같이 공부해요!', meaning: "Let's study together!" },
  { korean: '최고예요!', meaning: "You're the best!" },
  { korean: '보고 싶었어요!', meaning: 'I missed you!' },
  { korean: '천천히 해요.', meaning: "Take it slowly." },
  { korean: '오늘도 최고예요!', meaning: "You're the best today too!" },
];

/** Purchasable pet outfits + room decor (spendable XP, no feeding). */
export interface PetShopItem { id:string; kind:'outfit'|'room'; nameEn:string; nameBn:string; cost:number; icon:string; bg?:string }
export const PET_SHOP_ITEMS: PetShopItem[] = [
  { id:'pet-sunglasses', kind:'outfit', nameEn:'Sunglasses', nameBn:'সানগ্লাস', cost:150, icon:'🕶️' },
  { id:'pet-scarf', kind:'outfit', nameEn:'Winter scarf', nameBn:'শীতের স্কার্ফ', cost:200, icon:'🧣' },
  { id:'pet-party-hat', kind:'outfit', nameEn:'Party hat', nameBn:'পার্টি টুপি', cost:250, icon:'🥳' },
  { id:'pet-bowtie', kind:'outfit', nameEn:'Bow tie', nameBn:'বো টাই', cost:300, icon:'🎀' },
  { id:'pet-headphones', kind:'outfit', nameEn:'Headphones', nameBn:'হেডফোন', cost:400, icon:'🎧' },
  { id:'pet-cape', kind:'outfit', nameEn:'Hero cape', nameBn:'হিরো কেপ', cost:600, icon:'🦸' },
  { id:'room-cozy', kind:'room', nameEn:'Cozy room', nameBn:'আরামদায়ক ঘর', cost:200, icon:'🛋️', bg:'linear-gradient(135deg,#3b2f2f,#6b4f3a)' },
  { id:'room-seoul-night', kind:'room', nameEn:'Seoul night', nameBn:'সিউলের রাত', cost:400, icon:'🌃', bg:'linear-gradient(135deg,#141b3d,#4a2a6d)' },
  { id:'room-beach', kind:'room', nameEn:'Busan beach', nameBn:'বুসান বিচ', cost:500, icon:'🏖️', bg:'linear-gradient(135deg,#0e5a6d,#d9a441)' },
  { id:'room-palace', kind:'room', nameEn:'Royal palace', nameBn:'রাজপ্রাসাদ', cost:800, icon:'🏯', bg:'linear-gradient(135deg,#5d1a1a,#b8860b)' },
  { id:'room-galaxy', kind:'room', nameEn:'Galaxy room', nameBn:'গ্যালাক্সি ঘর', cost:1000, icon:'🌌', bg:'linear-gradient(135deg,#0b0033,#3d0a6d)' },
];
export const petShopItem = (id?:string|null)=>PET_SHOP_ITEMS.find(i=>i.id===id);
export function ownedPetItems(state:ProgressState):string[]{ return state.pet?.ownedItems?.filter(id=>petShopItem(id)) ?? []; }
/** Buy (if needed) and equip a pet outfit/room. Insufficient XP = unchanged. */
export function buyOrEquipPetItem(state:ProgressState,itemId:string,lifetimeXp:number,now=new Date().toISOString()):ProgressState{
  const item=petShopItem(itemId); if(!item) return state;
  const owned=ownedPetItems(state); let next=state;
  if(!owned.includes(itemId)){ const paid=spendXp(state,item.cost,lifetimeXp); if(!paid) return state; next=paid; }
  const pet=petOf(next);
  return {...next,pet:{...pet,ownedItems:[...new Set([...owned,itemId])],...(item.kind==='outfit'?{outfitId:itemId}:{roomId:itemId}),updatedAt:now}};
}
