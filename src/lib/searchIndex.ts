// Search index for the quick search palette.
//
// Built once from the 60 lessons (titles, descriptions, vocabulary) and a short
// list of pages. Everything is read-only; selecting a result only navigates.

import type { LessonData } from '../types';
import { LESSONS, MODULES } from '../data/lessons';
import { translate } from './i18n';

export type SearchKind = 'lesson' | 'word' | 'page' | 'grammar';

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  /** English title. Page titles double as translation keys. */
  title: string;
  /** Secondary line. Also doubles as a translation key where translated. */
  subtitle: string;
  /** Bangla secondary line for content entries (lessons and words). */
  subtitleBn?: string;
  to: string;
  /** Everything searchable for this entry, lower-cased on use. */
  haystack: string;
}

const PAGES: { id: string; title: string; subtitle: string; to: string; keywords?: string }[] = [
  { id: 'page-dashboard', title: 'Home', subtitle: 'Today’s plan and progress', to: '/dashboard', keywords: 'home dashboard হোম ড্যাশবোর্ড today streak plan' },
  { id: 'page-word-of-day', title: 'Word of the day', subtitle: 'Today’s Korean word on Home', to: '/dashboard', keywords: 'word of the day daily vocabulary today word' },
  { id: 'page-path', title: 'Learning path', subtitle: 'All eight modules at a glance', to: '/path', keywords: 'modules roadmap' },
  { id: 'page-lessons', title: 'All lessons', subtitle: 'Browse all 60 days', to: '/lessons', keywords: 'course days list' },
  { id: 'page-practice', title: 'Practice Lab', subtitle: 'Every practice mode in one place', to: '/practice', keywords: 'exercises labs training' },
  { id: 'page-revision', title: 'Smart revision', subtitle: 'Spaced-repetition cards', to: '/revision', keywords: 'srs cards due flashcards' },
  { id: 'page-saved', title: 'Saved words', subtitle: 'Bookmarks, CSV and Anki export', to: '/saved', keywords: 'bookmarks vocabulary export' },
  { id: 'page-mistakes', title: 'Mistake Notebook', subtitle: 'Wrong answers and weak skills', to: '/mistakes', keywords: 'errors weak review' },
  { id: 'page-challenge', title: 'Daily challenge', subtitle: "Today's mission and eight mixed questions", to: '/challenge', keywords: 'quiz daily streak mission bonus xp claim' },
  { id: 'page-deck', title: 'Vocabulary deck', subtitle: 'Anki-style spaced-repetition flip cards', to: '/deck', keywords: 'anki deck srs flashcards vocabulary saved words again hard good easy' },
  { id: 'page-stories', title: 'Story mode', subtitle: 'Short Korean stories with audio and questions', to: '/stories', keywords: 'story stories reading book tale momo busan kimchi graded reader comprehension' },
  { id: 'page-reading', title: 'Reading lab', subtitle: 'Sprints and short passages', to: '/reading', keywords: 'speed reading hangul' },
  { id: 'page-typing', title: 'Typing trainer', subtitle: '2-set keyboard drills', to: '/typing', keywords: 'keyboard wpm typing' },
  { id: 'page-keyboard', title: 'Korean keyboard practice', subtitle: 'Type words and sentences on the 2-set keyboard', to: '/keyboard', keywords: 'keyboard korean typing game compose syllable jamo 두벌식 타자 키보드' },
  { id: 'page-listening', title: 'Listening lab', subtitle: 'Minimal-pair ear training', to: '/listening', keywords: 'audio ear sounds pronunciation' },
  { id: 'page-speaking', title: 'Speaking lab', subtitle: 'Shadow sentences and check yourself', to: '/speaking', keywords: 'speaking shadowing pronunciation microphone talk' },
  { id: 'page-speed', title: 'Flashcard Speed Round', subtitle: 'Match words against the clock', to: '/speed', keywords: 'flashcard speed round game timed 60 seconds combo vocabulary' },
  { id: 'page-dictation', title: 'Listening Dictation', subtitle: 'Hear it, then build or type it', to: '/dictation', keywords: 'dictation listening write type hear sentence game' },
  { id: 'page-builder', title: 'Sentence Builder', subtitle: 'Tap Korean words into a sentence', to: '/builder', keywords: 'sentence builder build word order tiles grammar game duolingo' },
  { id: 'page-drama', title: 'K-drama Dialogue', subtitle: 'Drama-style scenes with audio and quiz', to: '/drama', keywords: 'kdrama drama dialogue scene cafe conversation' },
  { id: 'page-writing', title: 'Handwriting practice', subtitle: 'Trace Hangul letters and words with your finger', to: '/writing', keywords: 'handwriting writing trace draw finger hangul letters practice লেখা' },
  { id: 'page-eps', title: 'EPS-TOPIK Special', subtitle: 'Factory, safety and sign Korean with mini mock', to: '/eps', keywords: 'eps topik korea job factory work safety sign visa' },
  { id: 'page-topik', title: 'TOPIK Mock Timer', subtitle: 'Timed TOPIK I mock exam with auto-submit', to: '/topik', keywords: 'topik mock exam timer test timed practice paper listening reading grammar' },
  { id: 'page-share-card', title: 'Share your progress', subtitle: 'Progress card image with streak, XP and lessons', to: '/profile', keywords: 'share progress card image facebook download streak xp' },
  { id: 'page-day61', title: 'Day 61+', subtitle: 'Daily TOPIK I session after the course', to: '/day61', keywords: 'day 61 continue after graduation topik finisher advanced daily session' },
  { id: 'page-grammar', title: 'Grammar reference', subtitle: 'Search every pattern from the 60 lessons', to: '/grammar', keywords: 'grammar patterns particles reference lookup' },
  { id: 'page-survival', title: 'Survival Korean', subtitle: 'Real-life Seoul and Busan phrases', to: '/survival', keywords: 'travel phrases scenarios' },
  { id: 'page-achievements', title: 'Achievements', subtitle: 'Badges and milestones', to: '/achievements', keywords: 'badges rewards' },
  { id: 'page-shop', title: 'Rewards Shop', subtitle: 'Unlock themes, outfits and titles with XP', to: '/shop', keywords: 'shop rewards xp unlock theme outfit title streak freeze saif' },
  { id: 'page-profile', title: 'Profile', subtitle: 'Your account, week and progress file', to: '/profile', keywords: 'account stats week' },
  { id: 'page-final', title: 'Final exam', subtitle: 'Thirty questions to finish the course', to: '/final', keywords: 'test certificate exam' },
  { id: 'page-certificate', title: 'Certificate', subtitle: 'Print or save your certificate', to: '/certificate', keywords: 'print pdf completion' },
  { id: 'page-settings', title: 'Settings', subtitle: 'Audio, language, reminders and appearance', to: '/settings', keywords: 'theme dark light sound notifications' },
  { id: 'page-start', title: 'Start here', subtitle: 'First-day guide', to: '/start', keywords: 'onboarding beginner guide' },
];

function moduleTitle(module: number): string {
  return MODULES.find((item) => item.number === module)?.title ?? `Module ${module}`;
}

export function buildSearchIndex(lessons: LessonData[] = LESSONS): SearchEntry[] {
  const entries: SearchEntry[] = PAGES.map((page) => ({
    id: page.id,
    kind: 'page',
    title: page.title,
    subtitle: page.subtitle,
    to: page.to,
    haystack: [
      page.title,
      page.subtitle,
      page.keywords ?? '',
      // Bangla mode users can search page names in Bangla.
      translate('bn', page.title),
      translate('bn', page.subtitle),
    ].join(' '),
  }));

  // The same word can appear in several lessons; index it once, at its first day.
  const seenWords = new Set<string>();

  for (const lesson of lessons) {
    const module = moduleTitle(lesson.module);
    const vocabulary = lesson.vocabulary;
    const words = vocabulary.map((word) => `${word.korean} ${word.romanization} ${word.english} ${word.bangla}`).join(' ');
    entries.push({
      id: `lesson-${lesson.day}`,
      kind: 'lesson',
      title: `Day ${lesson.day} · ${lesson.title}`,
      subtitle: `Module ${lesson.module} · ${module}`,
      subtitleBn: `মডিউল ${lesson.module} · ${lesson.titleBn ?? lesson.title}`,
      to: `/learn/${lesson.day}`,
      haystack: [
        `day ${lesson.day}`,
        lesson.title,
        lesson.titleBn ?? '',
        lesson.description,
        lesson.descriptionBn ?? '',
        lesson.objectives.join(' '),
        lesson.objectivesBn?.join(' ') ?? '',
        words,
      ].join(' '),
    });

    entries.push({
      id: `grammar-${lesson.day}`,
      kind: 'grammar',
      title: lesson.title,
      subtitle: `Grammar · Day ${lesson.day} · ${module}`,
      subtitleBn: `ব্যাকরণ · দিন ${lesson.day} · ${lesson.titleBn ?? lesson.title}`,
      to: `/grammar?day=${lesson.day}`,
      haystack: [
        'grammar',
        lesson.title,
        lesson.titleBn ?? '',
        lesson.explainEn,
        lesson.explainBn,
        `day ${lesson.day}`,
      ].join(' '),
    });

    for (const word of vocabulary) {
      if (seenWords.has(word.korean)) continue;
      seenWords.add(word.korean);
      entries.push({
        id: `word-${lesson.day}-${word.korean}`,
        kind: 'word',
        title: word.korean,
        subtitle: `${word.romanization} · ${word.english}`,
        subtitleBn: `${word.romanization} · ${word.bangla}`,
        to: `/learn/${lesson.day}`,
        haystack: [
          word.korean,
          word.romanization,
          word.english,
          word.bangla,
          `day ${lesson.day}`,
          lesson.title,
          lesson.titleBn ?? '',
        ].join(' '),
      });
    }
  }

  return entries;
}

export const SEARCH_INDEX = buildSearchIndex();

export const QUICK_LINKS: SearchEntry[] = SEARCH_INDEX.filter((entry) => entry.kind === 'page').slice(0, 7);

/**
 * Substring search with a simple relevance order: exact title, title prefix,
 * title contains, then a match somewhere in the haystack. Stable for equal
 * scores, so results do not jump around while typing.
 */
export function searchEntries(entries: SearchEntry[], query: string, limit = 10): SearchEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const scored: { entry: SearchEntry; rank: number; at: number }[] = [];
  for (const entry of entries) {
    const title = entry.title.toLowerCase();
    // Page titles double as translation keys, so an exact Bangla page
    // name (e.g. হোম for Home) ranks like an exact English title.
    const titleBn = entry.kind === 'page' ? translate('bn', entry.title).toLowerCase() : '';
    const inTitle = Math.min(
      ...[title.indexOf(needle), titleBn.indexOf(needle)].filter((at) => at >= 0),
      Number.POSITIVE_INFINITY,
    );
    const titleAt = inTitle === Number.POSITIVE_INFINITY ? -1 : inTitle;
    const inAll = entry.haystack.toLowerCase().indexOf(needle);
    if (titleAt === -1 && inAll === -1) continue;
    const rank =
      title === needle || titleBn === needle
        ? 0
        : title.startsWith(needle) || titleBn.startsWith(needle)
          ? 1
          : titleAt >= 0
            ? 2
            : 3;
    scored.push({ entry, rank, at: titleAt >= 0 ? titleAt : inAll });
  }

  scored.sort((a, b) => a.rank - b.rank || a.at - b.at || a.entry.title.length - b.entry.title.length);
  return scored.slice(0, Math.max(1, limit)).map((item) => item.entry);
}
