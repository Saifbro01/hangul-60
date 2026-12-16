import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Compass,
  Flame,
  Keyboard,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { AdSlot } from '../components/AdSlot';
import { RecommendedNext } from '../components/RecommendedNext';
import { WordOfDayCard } from '../components/WordOfDayCard';
import { DailyMissionCard } from '../components/DailyMissionCard';
import { EasyStartCard } from '../components/FirstWeek';
import { showEasyStart } from '../lib/firstWeek';
import { RewardShopCard } from '../components/RewardShopCard';
import { InviteFriendsCard } from '../components/InviteFriendsCard';
import { PetCard } from '../components/PetCard';
import { MotivationQuote } from '../components/MotivationQuote';
import { Card, EmptyState, Skeleton, Tag } from '../components/ui';
import { LESSONS, MODULES, findVocab } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { localDateKey } from '../lib/localDate';
import {
  completedDays,
  currentLessonDay,
  incorrectCounts,
  totalXp,
  studyStreak,
  TOTAL_LESSONS,
  weeklyMinutes,
} from '../utils/progressState';
import { achievementsFor } from '../lib/achievements';
import { dueCards, mistakeCount, weakSkills } from '../engine/revision';

export default function DashboardPage() {
  const { fullName, user, loading } = useAuth();
  const { state, sync } = useProgress();
  const { t, settings } = useSettings();

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const done = completedDays(state);
  const doneCount = done.length;
  const streak = studyStreak(state);
  const todayKey = localDateKey();
  const week = weeklyMinutes(state, todayKey, settings.language === 'bn' ? 'bn-BD' : 'en-GB');
  const maxMinutes = Math.max(60, ...week.map((w) => w.minutes));
  // One badge system everywhere: the achievements list.
  const badges = achievementsFor(state);
  const revisionDue = dueCards(state, todayKey).length;
  const currentDay = currentLessonDay(state);
  const recent = state.attempts.slice(0, 4);
  const weak = Object.entries(incorrectCounts(state))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const name = fullName || user?.email?.split('@')[0] || 'Learner';
  const survivalPhrases = SURVIVAL_SCENARIOS.flatMap((scenario) => scenario.phrases);
  const todayPhraseIndex = Number(todayKey.replace(/-/g, '')) % survivalPhrases.length;
  const todaySurvivalPhrase = survivalPhrases[todayPhraseIndex];
  const weakestSkill = weakSkills(state, 3)[0];
  const mistakes = mistakeCount(state);

  const now = new Date();
  const dateLabel = now.toLocaleDateString(settings.language === 'bn' ? 'bn-BD' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const hour = now.getHours();
  const greeting = t(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Editorial header */}
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="eyebrow">{t('Home')} · {dateLabel}</p>
          <h1 className="mt-2 text-[1.75rem] font-semibold leading-tight text-ivory md:text-[2.35rem]">
            {greeting},{' '}
            <span className="whitespace-nowrap text-[#e9dcc2]">
              {name}
              <span className="korean-display text-accent">님</span>
            </span>
          </h1>
          {sync === 'syncing' ? (
            <p className="mt-1.5 text-sm text-[#a9a295]">{t('Syncing your progress…')}</p>
          ) : sync === 'error' ? (
            <p className="mt-1.5 text-sm text-[#a9a295]">{t('Progress could not sync. It is saved on this device.')}</p>
          ) : (
            <MotivationQuote className="mt-1.5 text-sm text-[#a9a295]" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="accent">{t('Day {day} of {total}', { day: currentDay, total: TOTAL_LESSONS })}</Tag>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/20 bg-orange-400/[.08] px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-orange-200">
            <Flame size={12} /> {streak} {t('day streak')}
          </span>
        </div>
      </header>

      {/*
        Home hierarchy, top to bottom: pet, today's lesson, daily
        mission/challenge, word of the day. Everything below is
        secondary. The share-progress card lives only in Profile
        (compact), not here.
      */}
      <PetCard />

      {/* Today: next lesson CTA, short actions, progress and time */}
      <RecommendedNext />

      {/* Daily mission / challenge */}
      <DailyMissionCard />

      {/* Word of the day */}
      <WordOfDayCard />

      {showEasyStart(currentDay, doneCount) && (
        <EasyStartCard currentDay={currentDay} completedCount={doneCount} streak={streak} />
      )}

      {/* Stat row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={Trophy} label={t('Lessons done')} value={`${doneCount}`} suffix={`/ ${TOTAL_LESSONS}`} />
        <Stat icon={Flame} label={t('Study streak')} value={String(streak)} suffix={t('days')} />
        <Stat icon={Star} label={t('Total XP')} value={String(totalXp(state))} suffix="xp" />
        <Stat icon={Award} label={t('Badges')} value={`${badges.filter((b) => b.unlocked).length}`} suffix={`/ ${badges.length}`} />
      </div>

      {/* XP rewards teaser */}
      <RewardShopCard />

      {/* Invite friends: both earn XP after the friend's first lesson */}
      <InviteFriendsCard compact />

      {/* Mistake strip */}
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/20 bg-amber-400/[.07] text-amber-200">
            <Target size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ivory">
              {t('Mistake words')} · {mistakes}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#8f897d]">
              {weakestSkill
                ? `${t('Weakest skill')}: ${weakestSkill.type.replace('-', ' ')} · ${weakestSkill.accuracy}%`
                : t('Words you miss in daily tests will appear here.')}
            </p>
          </div>
        </div>
        <Link
          to="/mistakes"
          className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
        >
          {t('Fix what you miss')} <ArrowRight size={14} />
        </Link>
      </Card>

      {/* Survival + Practice Lab */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Link to="/survival" className="group block min-w-0 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Card hover className="h-full overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="eyebrow text-orange-200/80">{t('Seoul · Busan · Everyday life')}</p>
                <h2 className="mt-2 text-2xl font-semibold text-ivory">{t('Survival Korean')}</h2>
                <p className="mt-1 text-sm text-[#a9a295]">{t('80 useful phrases for real life.')}</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-orange-300/20 bg-orange-400/10 text-orange-200 transition group-hover:translate-x-0.5">
                <ArrowUpRight size={17} />
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-orange-300/15 bg-orange-400/[.05] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[.22em] text-orange-200/80">{t("Today's phrase")}</p>
              <p className="korean-display mt-1.5 text-xl font-semibold text-ivory">{todaySurvivalPhrase.korean}</p>
              <p className="mt-1 text-sm text-[#ddd6c8]">{todaySurvivalPhrase.bangla}</p>
              <p className="mt-0.5 text-xs text-[#8f897d]">{todaySurvivalPhrase.english}</p>
            </div>
          </Card>
        </Link>

        <Card className="h-full overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-jade/80">{t('Read · Type · Improve')}</p>
              <h2 className="mt-2 text-2xl font-semibold text-ivory">{t('Practice Lab')}</h2>
              <p className="mt-1 text-sm text-[#a9a295]">{t('Focused labs for reading, typing and listening.')}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link to="/reading" className="group rounded-2xl border border-jade/20 bg-jade/[.05] p-4 transition hover:bg-jade/[.1]">
              <div className="flex items-center justify-between">
                <BookOpenCheck size={22} className="text-jade" />
                <ArrowRight size={15} className="text-jade transition group-hover:translate-x-1" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-ivory">{t('Reading lab')}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8f897d]">{t('Syllable sprint, vocabulary and short passages.')}</p>
            </Link>
            <Link to="/typing" className="group rounded-2xl border border-accent/20 bg-accent/[.05] p-4 transition hover:bg-accent/[.1]">
              <div className="flex items-center justify-between">
                <Keyboard size={22} className="text-accent" />
                <ArrowRight size={15} className="text-accent transition group-hover:translate-x-1" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-ivory">{t('Typing trainer')}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8f897d]">{t('Korean 2-set keyboard and key sequences.')}</p>
            </Link>
          </div>
        </Card>
      </div>

      {/* Modules */}
      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{t('The arc')}</p>
            <h2 className="mt-2 text-2xl font-semibold text-ivory">{t('Modules')}</h2>
          </div>
          <Link to="/path" className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
            {t('Open the path')} <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          {MODULES.map((m) => {
            const total = m.days[1] - m.days[0] + 1;
            const doneInModule = LESSONS.filter((l) => l.module === m.number && done.includes(l.day)).length;
            const active = currentDay >= m.days[0] && currentDay <= m.days[1];
            const available = LESSONS.some((l) => l.module === m.number);
            return (
              <Link
                key={m.number}
                to="/path"
                className={`group flex min-w-0 items-center gap-3 rounded-2xl border px-4 py-3 transition hover:border-accent/30 hover:bg-white/[.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active ? 'border-accent/35 bg-accent/[.05]' : 'border-white/[.07] bg-white/[.02]'
                } ${available ? '' : 'opacity-55'}`}
              >
                <span className="w-6 shrink-0 text-[11px] font-semibold tabular-nums text-[#8f897d]">
                  {String(m.number).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-semibold text-[#e9e2d5]">{t(m.title)}</span>
                    <span className="shrink-0 text-[10px] tabular-nums text-[#8f897d]">
                      {doneInModule}/{total}
                    </span>
                  </span>
                  <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/[.06]">
                    <span
                      className="block h-full rounded-full bg-[linear-gradient(90deg,#b98f52,#e8cfa2)] transition-[width] duration-700"
                      style={{ width: `${(doneInModule / total) * 100}%` }}
                    />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom insight cards */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">{t('This week')}</p>
              <h2 className="mt-1.5 text-lg font-semibold text-ivory">{t('Study rhythm')}</h2>
            </div>
            <span className="text-[10px] uppercase tracking-[.18em] text-[#8f897d]">{t('Goal 60 min')}</span>
          </div>
          <div className="mt-4 flex h-28 items-end gap-1.5">
            {week.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-20 w-full items-end rounded-md bg-white/[.035]">
                  <div
                    className="w-full rounded-md bg-[linear-gradient(180deg,#f6e8c8,#c9a468)] shadow-[0_0_18px_rgba(217,184,120,.18)] transition-all duration-700"
                    style={{ height: `${Math.max(4, (d.minutes / maxMinutes) * 100)}%` }}
                    title={`${d.minutes} minutes`}
                  />
                </div>
                <span className="text-[10px] text-[#8f897d]">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[#8f897d]">{t('Minutes studied per day')}</p>
        </Card>

        <Card>
          <p className="eyebrow">{t('Revision')}</p>
          <h2 className="mt-1.5 text-lg font-semibold text-ivory">{t('Words to revisit')}</h2>
          {weak.length === 0 && revisionDue > 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-[#a9a295]">
              {t('Smart revision cards are due today.')}{' '}
              <span className="font-semibold text-ivory">
                {revisionDue} {t('due')}
              </span>
            </p>
          ) : weak.length === 0 ? (
            <div className="mt-3">
              <EmptyState title={t('Nothing to revise yet')} text={t('Words you miss in daily tests will appear here.')} />
            </div>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {weak.map(([word, count]) => (
                <li key={word} className="flex items-center justify-between gap-3 rounded-lg border border-white/[.05] bg-white/[.025] px-3 py-1.5">
                  <span className="korean text-[15px] text-[#e9e2d5]">{word}</span>
                  <span className="truncate text-[10px] text-[#8f897d]">
                    {findVocab(word)?.english ?? ''} · {t('missed {count}×', { count })}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/revision" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
            {t('Open smart revision')} <ArrowRight size={13} />
          </Link>
        </Card>

        <Card>
          <p className="eyebrow">{t('Recent')}</p>
          <h2 className="mt-1.5 text-lg font-semibold text-ivory">{t('Daily tests')}</h2>
          {recent.length === 0 ? (
            <div className="mt-3">
              <EmptyState title={t('No tests yet')} text={t("Finish a lesson's daily test to see your scores here.")} />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-white/[.05]">
              {recent.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-[#c9c2b4]">{t('Day {day}', { day: a.day })}</span>
                  <span className={`font-semibold tabular-nums ${a.score / a.total >= 0.7 ? 'text-jade' : 'text-amber-300'}`}>
                    {a.score} / {a.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {sync === 'syncing' && <Skeleton className="h-4 w-1/3" />}

      <AdSlot placement="dashboard" className="mx-auto max-w-3xl" />
    </div>
  );
}

function Stat({ icon: Icon, label, value, suffix }: { icon: typeof Trophy; label: string; value: string; suffix: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <Icon size={17} className="text-accent" />
        <span className="text-[9px] font-bold uppercase tracking-[.18em] text-[#7e796e]">{suffix}</span>
      </div>
      <p className="stat-number mt-3 text-3xl leading-none text-ivory">{value}</p>
      <p className="mt-1.5 text-[11px] font-medium text-[#8f897d]">{label}</p>
    </Card>
  );
}
