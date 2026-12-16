import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Pencil, ShoppingBag, Volume2 } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Card, ProgressBar } from './ui';
import { HorangiAvatar } from './SaifAvatar';
import { equippedReward } from '../lib/rewards';
import {
  PET_CHANGE_COST,
  PET_NAME_MAX,
  PET_PHRASES,
  PET_SPECIES,
  canChoosePet,
  nextPetStage,
  petChoicePrompt,
  petHappiness,
  petMood,
  petNameOf,
  petOf,
  petSpeciesInfo,
  petSpeciesOf,
  petStage,
  type PetStage,
} from '../lib/pet';
import type { PetSpecies } from '../types';
import { spendableXp } from '../lib/rewards';
import { PET_SHOP_ITEMS, ownedPetItems, petShopItem } from '../lib/pet';
import { localDateKey } from '../lib/localDate';
import { speakKorean } from '../services/koreanAudio';
import { activeDaySet, completedDays, totalXp } from '../utils/progressState';

const STAGE_LABEL: Record<PetStage, string> = {
  baby: 'Baby',
  young: 'Young',
  strong: 'Strong',
  royal: 'Royal',
};

// Mobile avatar stays ~64-80px so the identity text beside it always has
// room; growth sizes only open up on sm+ screens.
const STAGE_SIZE: Record<PetStage, string> = {
  baby: 'h-16 w-16',
  young: 'h-20 w-20',
  strong: 'h-20 w-20 sm:h-24 sm:w-24',
  royal: 'h-20 w-20 sm:h-28 sm:w-28',
};

/**
 * Your pet (tiger Horangi by default; choose cat, dog, rabbit, panda or
 * fox). Studying makes the pet happy: mood/happiness derive from the last
 * active day, growth from lessons and XP, and XP-shop outfits show on the
 * pet. Tap the pet for hearts and a Korean phrase. No feeding mechanic.
 */
export function PetCard({ compact = false }: { compact?: boolean }) {
  const { state, renamePetTo, choosePet, buyPetItem } = useProgress();
  const { settings } = useSettings(); const bn = settings.language==='bn';
  const { t } = useSettings();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [taps, setTaps] = useState(0);
  // Tapping an animal only highlights it; the pet changes on Confirm.
  const [pending, setPending] = useState<PetSpecies | null>(null);
  const [phraseIndex, setPhraseIndex] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  const name = petNameOf(state);
  const species = petSpeciesOf(state);
  const speciesInfo = petSpeciesInfo(species);
  const chosen = petOf(state).chosen === true;
  const xp = totalXp(state);
  const balance = spendableXp(state, xp);
  const lessons = completedDays(state).length;
  const active = activeDaySet(state);
  const today = localDateKey();
  const mood = petMood(active, today);
  const happiness = petHappiness(active, today);
  const stage = petStage(lessons, xp);
  const next = nextPetStage(stage);
  const outfit = equippedReward(state, 'outfit', xp);
  const frame = equippedReward(state, 'frame', xp);
  const phrase = phraseIndex === null ? null : PET_PHRASES[phraseIndex % PET_PHRASES.length];

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const moodMessage =
    mood === 'happy'
      ? t('Happy today — you studied, so {name} is proud of you!', { name })
      : mood === 'okay'
        ? t('You studied yesterday. Study today to keep {name} happy.', { name })
        : mood === 'sad'
          ? t('{name} misses you. One lesson today will make your pet happy again.', { name })
          : t('Meet {name}, your pet {animal}. Study a lesson and {name} will be happy!', { name, animal: t(speciesInfo.animal).toLowerCase() });

  const tapPet = () => {
    setTaps((n) => n + 1);
    setPhraseIndex((i) => (i === null ? Math.floor(Math.random() * PET_PHRASES.length) : i + 1));
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPhraseIndex(null), 6000);
  };

  const saveName = () => {
    renamePetTo(draft);
    setEditing(false);
  };

  const prompt = pending ? petChoicePrompt(state, pending, xp) : null;
  const pendingInfo = pending ? petSpeciesInfo(pending) : null;

  const tapAnimal = (id: PetSpecies) => {
    // Already their pet: nothing to confirm. Otherwise just highlight it —
    // no selection (and no XP spend) until Confirm is tapped.
    if (chosen && id === species) {
      setPending(null);
      return;
    }
    setPending((current) => (current === id ? null : id));
  };

  const confirmChoice = () => {
    if (!pending || !prompt?.affordable) return;
    choosePet(pending);
    setPending(null);
  };

  const room = petShopItem(state.pet?.roomId); const petOutfit = petShopItem(state.pet?.outfitId); const owned = ownedPetItems(state);
  return (
    <Card className="relative overflow-hidden" >
      {room?.bg && <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{background:room.bg}} />}
      <div className="relative">
      {/* Header row: fixed-size avatar + identity. An explicit grid (not
          flex-wrap) so the text column can never collapse into a narrow
          strip beside the avatar and the outfits link on mobile. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:gap-4">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={tapPet}
            aria-label={t('Tap {name} your pet', { name })}
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span key={taps} className={taps > 0 ? 'block animate-bounce' : 'block'}>
              <HorangiAvatar
                outfitId={outfit?.id}
                framed={!!frame}
                name={name}
                mood={mood}
                species={species}
                className={compact ? 'h-16 w-16' : STAGE_SIZE[stage]}
              />
            </span>
          </button>
          {petOutfit && <span className="absolute -right-1 -top-1 text-xl" aria-hidden>{petOutfit.icon}</span>}
          {taps > 0 && (
            <span key={`hearts-${taps}`} className="pointer-events-none absolute -top-2 left-1/2 flex -translate-x-1/2 gap-0.5" aria-hidden="true">
              <Heart size={14} className="animate-ping text-rose-400" fill="currentColor" />
              <Heart size={11} className="text-rose-300" fill="currentColor" />
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="eyebrow">{t('Your pet')}</p>
          <h2 className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xl font-semibold text-ivory">
            <span className="min-w-0 break-words">{name}</span>
            <span className="korean-display text-base text-accent">{speciesInfo.korean}</span>
            <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
              {t(STAGE_LABEL[stage])}
            </span>
          </h2>
        </div>
      </div>

      {editing && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, PET_NAME_MAX))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveName();
              if (e.key === 'Escape') setEditing(false);
            }}
            placeholder={t('Pet name')}
            aria-label={t('Pet name')}
            autoFocus
            className="min-h-10 min-w-0 flex-1 basis-40 rounded-xl border border-white/15 bg-white/[.05] px-3 text-sm font-semibold text-ivory outline-none focus:border-accent/60"
          />
          <button type="button" onClick={saveName} className="min-h-10 rounded-xl border border-accent/40 bg-accent/10 px-3 text-sm font-semibold text-accent hover:bg-accent/20">
            {t('Save')}
          </button>
          <button type="button" onClick={() => setEditing(false)} className="min-h-10 rounded-xl border border-white/10 px-3 text-sm font-semibold text-slate-300 hover:bg-white/5">
            {t('Cancel')}
          </button>
        </div>
      )}

      {/* Mood, happiness and growth span the full card width below the
          header, so they read in normal lines on a phone. */}
      {phrase ? (
        <div className="mt-3 inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-slate-900">
          <span className="korean-display text-base font-bold">{phrase.korean}</span>
          <span className="text-xs text-slate-600">{t(phrase.meaning)}</span>
          <button
            type="button"
            onClick={() => speakKorean(phrase.korean, { rate: 0.9 })}
            aria-label={t('Listen')}
            className="rounded-full p-1 text-violet-700 hover:bg-violet-100"
          >
            <Volume2 size={15} />
          </button>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-[#a9a295]">{moodMessage}</p>
      )}

      <div className="mt-3 w-full">
        <ProgressBar value={happiness} label={t('Happiness')} />
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
        {next
          ? t('Grows to {stage} at {n} lessons ({done} done).', {
              stage: t(STAGE_LABEL[next.stage]),
              n: next.lessons,
              done: lessons,
            })
          : t('Fully grown — royal pet!')}
        {' · '}
        {t('Tap {name} to say hello.', { name })}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setDraft(name);
              setEditing(true);
            }}
            aria-label={t('Rename your pet')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            <Pencil size={12} /> {t('Rename')}
          </button>
        )}
        <Link
          to="/shop"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 text-xs font-semibold text-accent transition hover:bg-accent/20"
        >
          <ShoppingBag size={13} /> {t('Pet outfits')}
        </Link>
      </div>

      <div className="mt-4 border-t border-white/[.06] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ivory">{t('Choose your pet')}</p>
          <p className="text-xs text-slate-400">
            {chosen
              ? t('Changing pet costs {n} XP', { n: PET_CHANGE_COST })
              : t('Your first pet choice is free!')}
            {' · '}
            {t('Spendable XP')}: <span className="font-bold text-accent">{balance}</span>
            {' · '}
            {t('Total XP')}: {xp}
          </p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {PET_SPECIES.map((info) => {
            const selected = info.id === species;
            const highlighted = info.id === pending;
            const affordable = canChoosePet(state, info.id, xp);
            return (
              <button
                key={info.id}
                type="button"
                onClick={() => tapAnimal(info.id)}
                aria-pressed={highlighted || (selected && chosen)}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  highlighted
                    ? 'border-accent bg-accent/15 ring-2 ring-accent/60'
                    : selected && chosen
                      ? 'border-accent/60 bg-accent/10'
                      : affordable
                        ? 'border-white/[.08] bg-white/[.02] hover:border-accent/35 hover:bg-white/[.05]'
                        : 'border-white/[.05] opacity-60 hover:border-accent/35'
                }`}
              >
                <HorangiAvatar species={info.id} name={info.defaultName} className="h-12 w-12" />
                <span className="text-xs font-bold text-ivory">{t(info.animal)}</span>
                <span className="text-[11px] leading-tight text-slate-400">
                  {info.defaultName} · <span className="korean-display">{info.korean}</span>
                </span>
                {selected && chosen && <span className="text-[10px] font-bold uppercase tracking-wide text-accent">{t('Your pet')}</span>}
                {!selected && chosen && (
                  <span className="text-[10px] font-semibold text-slate-500">{PET_CHANGE_COST} XP</span>
                )}
              </button>
            );
          })}
        </div>
        {prompt && pendingInfo ? (
          <div
            role="alertdialog"
            aria-label={t('Choose {animal} as your pet?', { animal: t(pendingInfo.animal) })}
            className="mt-3 flex flex-col gap-3 rounded-2xl border border-accent/40 bg-accent/[.07] px-4 py-3 sm:flex-row sm:items-center"
          >
            <HorangiAvatar species={pendingInfo.id} name={pendingInfo.defaultName} className="h-12 w-12 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ivory">
                {t('Choose {animal} as your pet?', { animal: t(pendingInfo.animal) })}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                {prompt.isFirstChoice
                  ? t('Your first pet choice is free!')
                  : t('Change pet for {n} XP', { n: prompt.cost })}
                {!prompt.affordable && (
                  <>
                    {' · '}
                    {t('Earn {n} more spendable XP to change your pet. Your total XP and unlocks never go down.', {
                      n: prompt.shortfall,
                    })}
                  </>
                )}
              </p>
            </div>
            <div className="flex w-full shrink-0 gap-2 sm:w-auto">
              <button
                type="button"
                onClick={confirmChoice}
                disabled={!prompt.affordable}
                className="min-h-10 flex-1 rounded-xl border border-accent/50 bg-accent/20 px-4 text-sm font-bold text-accent transition enabled:hover:bg-accent/30 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none"
              >
                {t('Confirm')}
              </button>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="min-h-10 flex-1 rounded-xl border border-white/10 px-4 text-sm font-semibold text-slate-300 hover:bg-white/5 sm:flex-none"
              >
                {t('Cancel')}
              </button>
            </div>
          </div>
        ) : (
          chosen &&
          balance < PET_CHANGE_COST && (
            <p className="mt-2 text-xs text-slate-400">
              {t('Earn {n} more spendable XP to change your pet. Your total XP and unlocks never go down.', {
                n: PET_CHANGE_COST - balance,
              })}
            </p>
          )
        )}
      </div>
    {!compact && <div className="mt-4">
        <p className="text-sm font-semibold">{bn?'পেটের পোশাক ও ঘর':'Pet outfits & room'} · {balance} XP</p>
        <div className="mt-2 flex flex-wrap gap-2">{PET_SHOP_ITEMS.map(item=>{const has=owned.includes(item.id);const equipped=state.pet?.outfitId===item.id||state.pet?.roomId===item.id;const afford=has||balance>=item.cost;return <button key={item.id} disabled={!afford} onClick={()=>buyPetItem(item.id)} className={`rounded-full border px-3 py-1.5 text-xs ${equipped?'border-accent bg-accent/20':''} ${!afford?'opacity-40':''}`}>{item.icon} {bn?item.nameBn:item.nameEn} · {has?(equipped?(bn?'পরানো আছে':'Equipped'):(bn?'পরাও':'Equip')):`${item.cost} XP`}</button>})}</div>
      </div>}
      </div>
    </Card>
  );
}
