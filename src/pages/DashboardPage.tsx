import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpenCheck, Brain, Flame, Keyboard, Star, Target, Trophy } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { Button, Card, EmptyState, ProgressBar, Skeleton, Tag } from '../components/ui';
import { LESSONS, MODULES, getLesson, findVocab } from '../data/lessons';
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

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-400">Welcome back</p>
        <h1 className="text-3xl font-extrabold">{name} <span className="korean text-accent">님</span></h1>
        <p className="mt-1 text-xs text-slate-500">
          {sync === 'syncing' ? 'Syncing your progress…' : sync === 'error' ? 'Progress could not sync. It is saved on this device.' : ''}
        </p>
      </div>

      {/* Continue learning */}
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              {currentModule ? `Module ${currentModule.number} · ${currentModule.title}` : 'Course'}
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              Day {currentDay}{currentLesson ? ` · ${currentLesson.title}` : ''}
            </h2>
            <p className="mt-1 text-sm text-slate-400">Reading 20 min · Listening 20 min · Speaking 20 min</p>
          </div>
          {currentLesson ? (
            <Link to={`/lesson/${currentDay}`}>
              <Button className="w-full md:w-auto">
                Continue learning <ArrowRight size={16} />
              </Button>
            </Link>
          ) : (
            <Tag tone="success">Course complete</Tag>
          )}
        </div>
      </Card>

      {/* Daily login streak */}
      <Card className="glass-strong relative overflow-hidden border-violet-300/20 p-5 md:p-7">
        <div className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-orange-300/20 bg-gradient-to-br from-orange-400/20 to-rose-500/10 shadow-lg shadow-orange-500/10">
              <Flame size={42} className="text-orange-300" fill="rgba(251,146,60,.18)" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-orange-200/80">Daily login streak</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl font-black tracking-tight text-gradient tabular-nums md:text-5xl">{loginCount}</span>
                <span className="text-lg font-semibold text-slate-200">{loginCount === 1 ? 'day' : 'days'}</span>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                {loginCount === 0 ? 'Start your streak today. A little progress every day adds up.' : 'Showing up is a win. Keep your learning momentum alive!'}
              </p>
            </div>
          </div>
          <div className="min-w-0 md:w-64">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span>Last 14 days</span>
              <span>{loginDays.size} active days total</span>
            </div>
            <div className="grid grid-cols-7 gap-2" aria-label="Last 14 days login calendar">
              {calendarDays.map((day) => (
                <div key={day} title={day} className={"aspect-square rounded-lg border transition-colors " + (loginDays.has(day) ? "border-orange-300/40 bg-gradient-to-br from-orange-400 to-rose-500 shadow-md shadow-orange-500/20" : "border-white/10 bg-white/[.045]")} />
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">
              {daysToMilestone === 0 ? 'All milestones reached — amazing!' : daysToMilestone + ' more day' + (daysToMilestone === 1 ? '' : 's') + ' to your ' + nextMilestone + '-day milestone.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Survival Korean */}
      <Link to="/survival" className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <Card hover className="glass-strong overflow-hidden border-violet-300/15 transition-colors group-hover:border-violet-300/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-violet-200/80">Seoul · Busan · Everyday life</p><h2 className="mt-1 text-xl font-extrabold text-gradient">Survival Korean</h2><p className="mt-1 text-sm text-slate-400">বাস্তব জীবনের ৮০টি দরকারি বাক্য অনুশীলন করুন।</p></div>
            <span className="rounded-xl bg-violet-400/10 px-3 py-2 text-sm font-semibold text-violet-200">Explore <ArrowRight size={15} className="ml-1 inline" /></span>
          </div>
          <div className="mt-4 rounded-xl border border-orange-300/15 bg-orange-400/5 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-200">Today’s phrase</p>
            <p className="korean mt-1 text-lg font-bold">{todaySurvivalPhrase.korean}</p>
            <p className="text-sm text-slate-200">{todaySurvivalPhrase.bangla}</p>
            <p className="text-xs text-slate-500">{todaySurvivalPhrase.english}</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {survivalPreview.map((phrase) => <div key={phrase.korean} className="rounded-xl bg-white/[.035] px-3 py-2"><p className="korean text-sm font-semibold">{phrase.korean}</p><p className="mt-1 line-clamp-1 text-xs text-slate-400">{phrase.bangla}</p></div>)}
          </div>
        </Card>
      </Link>

      {/* Practice Lab */}
      <Card className="glass-strong relative overflow-hidden border-violet-300/20 p-5 md:p-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-electric/10 blur-3xl" />
        <div className="relative"><p className="text-xs font-semibold uppercase tracking-[.18em] text-violet-200/80">Read · Type · Improve</p><h2 className="mt-1 text-2xl font-extrabold text-gradient">Practice Lab</h2><p className="mt-1 text-sm text-slate-400">দুইটি focused lab-এ Korean reading ও keyboard typing দক্ষতা বাড়ান।</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link to="/reading" className="group w-full rounded-2xl border border-violet-300/20 bg-violet-400/[.08] p-4 transition hover:bg-violet-400/[.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><div className="flex items-center justify-between"><BookOpenCheck size={25} className="text-violet-200"/><ArrowRight size={17} className="text-violet-200 transition group-hover:translate-x-1"/></div><h3 className="mt-3 text-lg font-bold">Reading Lab</h3><p className="mt-1 text-xs text-slate-400">Syllable sprint, vocabulary and six reading passages.</p><span className="mt-4 inline-flex w-full justify-center rounded-xl bg-violet-400/20 px-4 py-3 text-sm font-bold text-violet-100">Open Reading Lab</span></Link>
            <Link to="/typing" className="group w-full rounded-2xl border border-blue-300/20 bg-blue-400/[.07] p-4 transition hover:bg-blue-400/[.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><div className="flex items-center justify-between"><Keyboard size={25} className="text-blue-200"/><ArrowRight size={17} className="text-blue-200 transition group-hover:translate-x-1"/></div><h3 className="mt-3 text-lg font-bold">Typing Trainer</h3><p className="mt-1 text-xs text-slate-400">Learn the Korean 2-set keyboard and practise key sequences.</p><span className="mt-4 inline-flex w-full justify-center rounded-xl bg-blue-400/20 px-4 py-3 text-sm font-bold text-blue-100">Open Typing Trainer</span></Link>
          </div>
        </div>
      </Card>

      {/* Smart practice */}
      <Card className="glass-strong relative overflow-hidden border-violet-300/20 p-5 md:p-7">
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-violet-200/80">
            <Brain size={14} /> Spaced repetition
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-gradient">Smart practice</h2>
          <p className="mt-1 text-sm text-slate-400">
            {dueToday > 0 ? `${dueToday} review card${dueToday === 1 ? ' is' : 's are'} due today.` : 'No reviews are overdue — a short session still helps.'}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link to="/revision" className="group rounded-2xl border border-emerald-300/20 bg-emerald-400/[.07] p-4 transition hover:bg-emerald-400/[.13] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <div className="flex items-center justify-between">
                <Brain size={22} className="text-emerald-200" />
                <ArrowRight size={16} className="text-emerald-200 transition group-hover:translate-x-1" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-white">{dueToday}</p>
              <p className="text-xs text-slate-400">Cards due today</p>
            </Link>
            <Link to="/mistakes" className="group rounded-2xl border border-amber-300/20 bg-amber-400/[.07] p-4 transition hover:bg-amber-400/[.13] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <div className="flex items-center justify-between">
                <Target size={22} className="text-amber-200" />
                <ArrowRight size={16} className="text-amber-200 transition group-hover:translate-x-1" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-white">{mistakeCount(state)}</p>
              <p className="text-xs text-slate-400">Mistake words</p>
            </Link>
            <Link to="/challenge" className="group rounded-2xl border border-orange-300/20 bg-orange-400/[.07] p-4 transition hover:bg-orange-400/[.13] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <div className="flex items-center justify-between">
                <Flame size={22} className="text-orange-200" />
                <ArrowRight size={16} className="text-orange-200 transition group-hover:translate-x-1" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-white">{challenge ? `${challenge.score}/${challenge.total}` : 'Open'}</p>
              <p className="text-xs text-slate-400">Daily challenge</p>
            </Link>
          </div>
          {weakestSkill && (
            <p className="mt-3 text-xs text-slate-400">
              Weakest skill: <span className="font-semibold text-violet-200">{weakestSkill.type.replace('-', ' ')}</span> · {weakestSkill.accuracy}% accuracy.{' '}
              <Link to="/mistakes" className="text-electric hover:underline">See the report →</Link>
            </p>
          )}
        </div>
      </Card>

      {/* Daily 60-minute routine */}
      <Card>
        <h2 className="font-bold">Daily 60-minute routine</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
          {[
            ['Vocabulary', '10 min'],
            ['Grammar', '15 min'],
            ['Listening', '10 min'],
            ['Speaking', '10 min'],
            ['Writing', '10 min'],
            ['Daily quiz', '5 min'],
          ].map(([label, mins]) => (
            <div key={label} className="flex justify-between rounded-lg bg-white/5 px-3 py-2">
              <span className="text-slate-300">{label}</span>
              <span className="text-slate-500">{mins}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={Trophy} label="Lessons done" value={`${doneCount} / ${TOTAL_LESSONS}`} />
        <Stat icon={Flame} label="Study streak" value={String(streak)} />
        <Stat icon={Star} label="Total XP" value={String(xp)} />
        <Stat icon={Award} label="Badges" value={`${badges.filter((b) => b.unlocked).length} / ${badges.length}`} />
      </div>

      <Card>
        <ProgressBar value={percent} label="Course progress" />
      </Card>

      {/* Modules */}
      <section>
        <h2 className="mb-3 text-lg font-bold">Modules</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {MODULES.map((m) => {
            const lessonsInModule = LESSONS.filter((l) => l.module === m.number);
            const doneInModule = lessonsInModule.filter((l) => done.includes(l.day)).length;
            const available = lessonsInModule.length > 0;
            return (
              <Card key={m.number} className={available ? '' : 'opacity-60'}>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">Module {m.number} · Days {m.days[0]}–{m.days[1]}</p>
                  {available ? <Tag tone="success">Available</Tag> : <Tag tone="muted">Coming soon</Tag>}
                </div>
                <p className="mt-1 font-semibold">{m.title}</p>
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
          <h2 className="font-bold">This week</h2>
          <div className="mt-4 flex h-36 items-end gap-2">
            {week.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-28 w-full items-end rounded-lg bg-white/5">
                  <div
                    className="w-full rounded-lg bg-gradient-to-t from-accent to-electric transition-all duration-700"
                    style={{ height: `${Math.max(4, (d.minutes / maxMinutes) * 100)}%` }}
                    title={`${d.minutes} minutes`}
                  />
                </div>
                <span className="text-[11px] text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Minutes studied per day (goal: 60)</p>
        </Card>

        {/* Badges */}
        <Card>
          <h2 className="font-bold">Achievements</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-xl border px-3 py-3 text-sm ${
                  b.unlocked ? 'border-success/40 bg-success/10 text-green-200' : 'border-white/10 text-slate-500'
                }`}
              >
                {b.unlocked ? '🏅 ' : '🔒 '}
                {b.title}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Recent quiz scores */}
        <Card>
          <h2 className="font-bold">Recent daily tests</h2>
          {recent.length === 0 ? (
            <EmptyState title="No tests yet" text="Finish a lesson's daily test to see your scores here." />
          ) : (
            <ul className="mt-3 divide-y divide-white/5">
              {recent.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-slate-300">Day {a.day}</span>
                  <span className={a.score / a.total >= 0.7 ? 'text-green-300' : 'text-amber-300'}>
                    {a.score} / {a.total}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recommended revision */}
        <Card>
          <h2 className="font-bold">Recommended revision</h2>
          {weak.length === 0 ? (
            <EmptyState title="Nothing to revise yet" text="Words you miss in daily tests will appear here." />
          ) : (
            <ul className="mt-3 space-y-2">
              {weak.map(([word, count]) => (
                <li key={word} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                  <span className="korean text-lg">{word}</span>
                  <span className="text-xs text-slate-400">
                    {findVocab(word)?.english ?? ''} · missed {count}×
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/revision" className="mt-4 inline-block text-sm text-electric hover:underline">
            Open revision flashcards →
          </Link>
        </Card>
      </div>

      {/* Lessons completed loader hint for slow networks */}
      {sync === 'syncing' && <Skeleton className="h-4 w-1/3" />}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Trophy; label: string; value: string }) {
  return (
    <Card hover className="p-4">
      <Icon size={18} className="text-electric" />
      <p className="mt-3 text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </Card>
  );
}
