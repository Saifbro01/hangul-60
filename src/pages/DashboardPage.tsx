import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Brain,
  Flame,
  Keyboard,
  Lock,
  Medal,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { AdSlot } from '../components/AdSlot';
import { RecommendedNext } from '../components/RecommendedNext';
import { MotivationQuote } from '../components/MotivationQuote';
import { Button, Card, EmptyState, ProgressBar, Skeleton, Tag } from '../components/ui';
import { LESSONS, MODULES, getLesson, findVocab } from '../data/lessons';
import { lessonTitle } from '../lib/lessonText';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { currentStreak, localDateKey, recentLocalDateKeys } from '../lib/localDate';
import {
  activeDaySet,
  badgesFor,
  completedDays,
  currentLessonDay,
  incorrectCounts,
  totalXp,
  loginStreak,
  TOTAL_LESSONS,
  weeklyMinutes,
} from '../utils/progressState';
import { challengeRecord, dueCards, mistakeCount, weakSkills } from '../engine/revision';

export default function DashboardPage() {
  const { fullName, user, loading } = useAuth();
  const { state, sync } = useProgress();
  const { t, settings } = useSettings();
  const language = settings.language;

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
  const percent = (doneCount / TOTAL_LESSONS) * 100;
  const streak = currentStreak(activeDaySet(state));
  const loginDays = new Set(state.loginDays ?? []);
  const loginCount = loginStreak(state);
  const todayKey = localDateKey();
  const calendarDays = recentLocalDateKeys(14, todayKey);
  const nextMilestone = [3, 7, 30].find((milestone) => milestone > loginCount) ?? 30;
  const daysToMilestone = Math.max(0, nextMilestone - loginCount);
  const xp = totalXp(state);
  const week = weeklyMinutes(state);
  const maxMinutes = Math.max(60, ...week.map((w) => w.minutes));
  const badges = badgesFor(state);
  const currentDay = currentLessonDay(state);
  const currentLesson = getLesson(currentDay);
  const currentModule = MODULES.find((m) => currentDay >= m.days[0] && currentDay <= m.days[1]);
  const recent = state.attempts.slice(0, 5);
  const weak = Object.entries(incorrectCounts(state))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const name = fullName || user?.email?.split('@')[0] || 'Learner';
  const survivalPhrases = SURVIVAL_SCENARIOS.flatMap((scenario) => scenario.phrases);
  const todayPhraseIndex = Number(todayKey.replace(/-/g, '')) % survivalPhrases.length;
  const todaySurvivalPhrase = survivalPhrases[todayPhraseIndex];
  const survivalPreview = survivalPhrases.slice(0, 3);
  const dueToday = dueCards(state, todayKey).length;
  const challenge = challengeRecord(state, todayKey);
  const weakestSkill = weakSkills(state, 3)[0];

  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const hour = now.getHours();
  const greeting = t(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

  return (
    <div className="space-y-6">
      {/* Editorial header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{dateLabel}</p>
          <h1 className="mt-2 text-[2.1rem] font-semibold leading-tight text-ivory md:text-[2.6rem]">
            {greeting}, {name}
            <span className="korean-display text-accent">님</span>
          </h1>
          {sync === 'syncing' ? (
            <p className="mt-2 text-sm text-[#a9a295]">{t('Syncing your progress…')}</p>
          ) : sync === 'error' ? (
            <p className="mt-2 text-sm text-[#a9a295]">{t('Progress could not sync. It is saved on this device.')}</p>
          ) : (
            <MotivationQuote className="mt-2 text-sm text-[#a9a295]" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="accent">Day {currentDay} of {TOTAL_LESSONS}</Tag>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/20 bg-orange-400/[.08] px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-orange-200">
            <Flame size={12} /> {loginCount} {t('day streak')}
          </span>
        </div>
      </header>

      {/* Hero: continue learning + course ring */}
      <Card className="relative overflow-hidden p-0">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/[.12] blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-8 p-6 md:grid-cols-[1.25fr_auto] md:items-center md:p-9">
          <div>
            <p className="eyebrow">
              {currentModule ? `Module ${String(currentModule.number).padStart(2, '0')} · ${currentModule.title}` : 'The course'}
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-ivory md:text-[2.4rem]">
              Day {currentDay}
              {currentLesson ? <span className="block text-[#cdbfa4]"> {lessonTitle(currentLesson, language)}</span> : null}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#a9a295]">
              {t('Reading 20 min · Listening 20 min · Speaking 20 min. A short test closes the day.')}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {currentLesson ? (
                <Link to={`/lesson/${currentDay}`}>
                  <Button className="px-6 py-3">
                    {doneCount === 0 ? t('Start Day 1') : t('Continue learning')} <ArrowRight size={16} />
                  </Button>
                </Link>
              ) : (
                <Tag tone="success">{t('Course complete')}</Tag>
              )}
              <Link to="/path">
                <Button variant="secondary" className="px-5 py-3">
                  {t('View the path')}
                </Button>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[.16em] text-[#8f897d]">
              <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-accent" /> {t('Read')}</span>
              <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-jade" /> {t('Listen')}</span>
              <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#c9a468]" /> {t('Speak')}</span>
            </div>
          </div>

          <ProgressRing percent={percent} done={doneCount} />
        </div>
      </Card>

      {/* Stat row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={Trophy} label={t('Lessons done')} value={`${doneCount}`} suffix={`/ ${TOTAL_LESSONS}`} />
        <Stat icon={Flame} label={t('Study streak')} value={String(streak)} suffix={t('days')} />
        <Stat icon={Star} label={t('Total XP')} value={String(xp)} suffix="xp" />
        <Stat icon={Award} label={t('Badges')} value={`${badges.filter((b) => b.unlocked).length}`} suffix={`/ ${badges.length}`} />
      </div>

      <RecommendedNext />

      {/* Smart practice */}
      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow flex items-center gap-2"><Brain size={12} /> {t('Spaced repetition')}</p>
            <h2 className="mt-2 text-2xl font-semibold text-ivory">{t('Smart practice')}</h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#8f897d]">
            {dueToday > 0
              ? `${dueToday} review card${dueToday === 1 ? ' is' : 's are'} due today.`
              : 'No reviews are overdue — a short session still strengthens memory.'}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <PracticeTile
            to="/revision"
            icon={Brain}
            value={String(dueToday)}
            label={t('Cards due today')}
            detail="Rate again · hard · good · easy"
          />
          <PracticeTile
            to="/mistakes"
            icon={Target}
            value={String(mistakeCount(state))}
            label={t('Mistake words')}
            detail="Weak words and skill report"
          />
          <PracticeTile
            to="/challenge"
            icon={Flame}
            value={challenge ? `${challenge.score}/${challenge.total}` : 'Open'}
            label={t('Daily challenge')}
            detail="Eight mixed questions"
          />
        </div>
        {weakestSkill && (
          <p className="mt-3 text-xs text-[#8f897d]">
            Weakest skill:{' '}
            <span className="font-semibold text-[#e8cfa2]">{weakestSkill.type.replace('-', ' ')}</span> · {weakestSkill.accuracy}% accuracy.{' '}
            <Link to="/mistakes" className="text-accent hover:underline">
              See the report →
            </Link>
          </p>
        )}
      </section>

      {/* Survival + Practice Lab */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Link to="/survival" className="group block min-w-0 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Card hover className="h-full overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="eyebrow text-orange-200/80">Seoul · Busan · Everyday life</p>
                <h2 className="mt-2 text-2xl font-semibold text-ivory">Survival Korean</h2>
                <p className="mt-1 text-sm text-[#a9a295]">বাস্তব জীবনের ৮০টি দরকারি বাক্য অনুশীলন করুন।</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-orange-300/20 bg-orange-400/10 text-orange-200 transition group-hover:translate-x-0.5">
                <ArrowUpRight size={17} />
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-orange-300/15 bg-orange-400/[.05] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[.22em] text-orange-200/80">Today&apos;s phrase</p>
              <p className="korean-display mt-1.5 text-xl font-semibold text-ivory">{todaySurvivalPhrase.korean}</p>
              <p className="mt-1 text-sm text-[#ddd6c8]">{todaySurvivalPhrase.bangla}</p>
              <p className="mt-0.5 text-xs text-[#8f897d]">{todaySurvivalPhrase.english}</p>
            </div>

            <div className="mt-3 space-y-2">
              {survivalPreview.map((phrase) => (
                <div key={phrase.korean} className="flex items-center justify-between gap-3 rounded-xl bg-white/[.025] px-3 py-2">
                  <p className="korean text-sm font-semibold text-[#e9e2d5]">{phrase.korean}</p>
                  <p className="truncate text-[11px] text-[#8f897d]">{phrase.bangla}</p>
                </div>
              ))}
            </div>
          </Card>
        </Link>

        <Card className="h-full overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-jade/80">Read · Type · Improve</p>
              <h2 className="mt-2 text-2xl font-semibold text-ivory">{t('Practice Lab')}</h2>
              <p className="mt-1 text-sm text-[#a9a295]">দুইটি focused lab-এ Korean reading ও typing দক্ষতা বাড়ান।</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link to="/reading" className="group rounded-2xl border border-jade/20 bg-jade/[.05] p-4 transition hover:bg-jade/[.1]">
              <div className="flex items-center justify-between">
                <BookOpenCheck size={23} className="text-jade" />
                <ArrowRight size={16} className="text-jade transition group-hover:translate-x-1" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-ivory">Reading Lab</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8f897d]">Syllable sprint, vocabulary and six passages.</p>
            </Link>
            <Link to="/typing" className="group rounded-2xl border border-accent/20 bg-accent/[.05] p-4 transition hover:bg-accent/[.1]">
              <div className="flex items-center justify-between">
                <Keyboard size={23} className="text-accent" />
                <ArrowRight size={16} className="text-accent transition group-hover:translate-x-1" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-ivory">Typing Trainer</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8f897d]">Korean 2-set keyboard and key sequences.</p>
            </Link>
          </div>
          <div className="mt-4">
            <ProgressBar value={percent} label={t('Course progress')} />
          </div>
        </Card>
      </div>

      {/* Daily routine */}
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{t('The daily hour')}</p>
            <h2 className="mt-2 text-xl font-semibold text-ivory">{t('A balanced sixty minutes')}</h2>
          </div>
          <span className="text-[10px] uppercase tracking-[.2em] text-[#8f897d]">Vocabulary · Grammar · Listening · Speaking · Writing · Quiz</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
          {[
            ['Vocabulary', '10 min'],
            ['Grammar', '15 min'],
            ['Listening', '10 min'],
            ['Speaking', '10 min'],
            ['Writing', '10 min'],
            ['Daily quiz', '5 min'],
          ].map(([label, mins]) => (
            <div key={label} className="flex items-center justify-between rounded-xl border border-white/[.05] bg-white/[.025] px-3.5 py-2.5">
              <span className="text-[#c9c2b4]">{label}</span>
              <span className="text-[11px] font-semibold tabular-nums text-[#8f897d]">{mins}</span>
            </div>
          ))}
        </div>
      </Card>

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
        <div className="grid gap-3 md:grid-cols-2">
          {MODULES.map((m) => {
            const lessonsInModule = LESSONS.filter((l) => l.module === m.number);
            const doneInModule = lessonsInModule.filter((l) => done.includes(l.day)).length;
            const available = lessonsInModule.length > 0;
            return (
              <Card key={m.number} className={available ? '' : 'opacity-60'}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#8f897d]">
                    Module {String(m.number).padStart(2, '0')} · Days {m.days[0]}–{m.days[1]}
                  </p>
                  {available ? <Tag tone="success">{t('Available')}</Tag> : <Tag tone="muted">{t('Soon')}</Tag>}
                </div>
                <p className="mt-1.5 font-display text-lg font-semibold text-[#e9e2d5]">{m.title}</p>
                {available && (
                  <div className="mt-3">
                    <ProgressBar
                      value={(doneInModule / (m.days[1] - m.days[0] + 1)) * 100}
                      label={`${doneInModule} of ${m.days[1] - m.days[0] + 1} lessons`}
                    />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Weekly activity */}
        <Card>
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">{t('This week')}</p>
              <h2 className="mt-2 text-xl font-semibold text-ivory">{t('Study rhythm')}</h2>
            </div>
            <span className="text-[10px] uppercase tracking-[.18em] text-[#8f897d]">{t('Goal 60 min')}</span>
          </div>
          <div className="mt-5 flex h-36 items-end gap-2">
            {week.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-28 w-full items-end rounded-lg bg-white/[.035]">
                  <div
                    className="w-full rounded-lg bg-[linear-gradient(180deg,#f6e8c8,#c9a468)] shadow-[0_0_18px_rgba(217,184,120,.18)] transition-all duration-700"
                    style={{ height: `${Math.max(4, (d.minutes / maxMinutes) * 100)}%` }}
                    title={`${d.minutes} minutes`}
                  />
                </div>
                <span className="text-[10px] text-[#8f897d]">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-[#8f897d]">{t('Minutes studied per day')}</p>
        </Card>

        {/* Badges */}
        <Card>
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">{t('Milestones')}</p>
              <h2 className="mt-2 text-xl font-semibold text-ivory">{t('Achievements')}</h2>
            </div>
            <Link to="/achievements" className="inline-flex min-h-11 items-center text-[10px] font-semibold uppercase tracking-[.18em] text-accent hover:underline">
              {t('View all achievements')}
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-[12px] font-semibold ${
                  b.unlocked ? 'border-jade/30 bg-jade/[.07] text-[#d0e7dd]' : 'border-white/[.06] text-[#7e796e]'
                }`}
              >
                {b.unlocked ? <Medal size={14} className="shrink-0 text-jade" /> : <Lock size={13} className="shrink-0" />}
                <span className="truncate">{b.title}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Recent quiz scores */}
        <Card>
          <p className="eyebrow">{t('Recent')}</p>
          <h2 className="mt-2 text-xl font-semibold text-ivory">{t('Daily tests')}</h2>
          {recent.length === 0 ? (
            <div className="mt-4">
              <EmptyState title={t('No tests yet')} text={t("Finish a lesson's daily test to see your scores here.")} />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-white/[.05]">
              {recent.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-[#c9c2b4]">Day {a.day}</span>
                  <span className={`font-semibold tabular-nums ${a.score / a.total >= 0.7 ? 'text-jade' : 'text-amber-300'}`}>
                    {a.score} / {a.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recommended revision */}
        <Card>
          <p className="eyebrow">Revision</p>
          <h2 className="mt-2 text-xl font-semibold text-ivory">{t('Words to revisit')}</h2>
          {weak.length === 0 ? (
            <div className="mt-4">
              <EmptyState title={t('Nothing to revise yet')} text={t('Words you miss in daily tests will appear here.')} />
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {weak.map(([word, count]) => (
                <li key={word} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.05] bg-white/[.025] px-3 py-2">
                  <span className="korean text-lg text-[#e9e2d5]">{word}</span>
                  <span className="truncate text-[11px] text-[#8f897d]">
                    {findVocab(word)?.english ?? ''} · missed {count}×
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/revision" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
            {t('Open smart revision')} <ArrowRight size={13} />
          </Link>
        </Card>
      </div>

      {sync === 'syncing' && <Skeleton className="h-4 w-1/3" />}

      <AdSlot placement="dashboard" className="mx-auto max-w-3xl" />
    </div>
  );
}

function Stat({ icon: Icon, label, value, suffix }: { icon: typeof Trophy; label: string; value: string; suffix: string }) {
  return (
    <Card hover className="p-4">
      <div className="flex items-center justify-between">
        <Icon size={17} className="text-accent" />
        <span className="text-[9px] font-bold uppercase tracking-[.18em] text-[#7e796e]">{suffix}</span>
      </div>
      <p className="stat-number mt-3 text-3xl leading-none text-ivory">{value}</p>
      <p className="mt-1.5 text-[11px] font-medium text-[#8f897d]">{label}</p>
    </Card>
  );
}

function PracticeTile({
  to,
  icon: Icon,
  value,
  label,
  detail,
}: {
  to: string;
  icon: typeof Brain;
  value: string;
  label: string;
  detail: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-3xl border border-[rgba(233,206,160,.12)] bg-white/[.025] p-5 transition duration-300 hover:-translate-y-1 hover:border-accent/30 hover:bg-white/[.045] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="flex items-center justify-between">
        <Icon size={20} className="text-accent" />
        <ArrowUpRight size={15} className="text-[#7e796e] transition group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>
      <p className="stat-number mt-5 text-3xl leading-none text-ivory">{value}</p>
      <p className="mt-2 text-[12px] font-semibold text-[#ddd6c8]">{label}</p>
      <p className="mt-0.5 text-[10px] uppercase tracking-[.12em] text-[#7e796e]">{detail}</p>
    </Link>
  );
}

function ProgressRing({ percent, done }: { percent: number; done: number }) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative mx-auto grid h-44 w-44 place-items-center">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="2" />
        <circle cx="80" cy="80" r={radius - 10} fill="none" stroke="rgba(233,206,160,.08)" strokeWidth="1" />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="url(#dash-ring)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
        <defs>
          <linearGradient id="dash-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e8c8" />
            <stop offset="55%" stopColor="#d9b878" />
            <stop offset="100%" stopColor="#9c7842" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="stat-number text-4xl leading-none text-ivory">{Math.round(clamped)}%</p>
        <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[.24em] text-[#8f897d]">{done} of {TOTAL_LESSONS} days</p>
      </div>
    </div>
  );
}
