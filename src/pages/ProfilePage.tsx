import { useNavigate, Link } from 'react-router-dom';
import { LogOut, CheckCircle2, Settings, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Avatar } from '../components/Avatar';
import { AdSlot } from '../components/AdSlot';
import { WeekRecap } from '../components/WeekRecap';
import { ShareProgressCard } from '../components/ShareProgressCard';
import { InviteFriendsCard } from '../components/InviteFriendsCard';
import { DonateCard } from '../components/DonateCard';
import { HorangiAvatar } from '../components/SaifAvatar';
import { PetCard } from '../components/PetCard';
import { petNameOf, petSpeciesOf } from '../lib/pet';
import { equippedReward } from '../lib/rewards';
import { Button, Card, ProgressBar, useToast } from '../components/ui';
import { useAvatar } from '../hooks/useAvatar';
import { TOTAL_LESSONS, completedDays, courseComplete, passedFinal, studyStreak, totalXp } from '../utils/progressState';
import { levelForLessons } from '../lib/shareCard';
import { achievementsFor } from '../lib/achievements';

export default function ProfilePage() {
  const { user, configured, fullName, signOut } = useAuth();
  const { state } = useProgress();
  const { t } = useSettings();
  const { show } = useToast();
  const navigate = useNavigate();

  const done = completedDays(state).length;
  const xp = totalXp(state);
  const badges = achievementsFor(state);
  const unlocked = badges.filter((b) => b.unlocked).length;
  const percent = Math.round((done / TOTAL_LESSONS) * 100);
  const displayName = fullName || user?.email?.split('@')[0] || 'Guest';
  const avatar = useAvatar(displayName);
  const equippedTitle = equippedReward(state, 'title', xp);
  const equippedOutfit = equippedReward(state, 'outfit', xp);
  const equippedFrame = equippedReward(state, 'frame', xp);

  const handleSignOut = async () => {
    await signOut();
    show(t('You have been signed out.'), 'info');
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">{t('Your account')}</p>
        <h1 className="mt-2 text-[2.4rem] font-semibold leading-tight text-ivory">{t('Profile')}</h1>
      </div>

      <Link
        to="/settings"
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 transition hover:bg-accent/20"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
          <Settings size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-ivory">{t('Settings')}</span>
          <span className="block text-xs text-slate-400">{t('Audio, language, notifications and appearance. Saved on this device; never touches your progress.')}</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-accent" />
      </Link>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar preset={avatar.preset} initials={avatar.initials} hue={avatar.hue} size={64} />
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{displayName}</p>
              {equippedTitle && <p className="text-sm font-semibold text-accent">⭐ {t(equippedTitle.name)}</p>}
              {!(configured && user) && (
                <p className="truncate text-sm text-slate-400">{t('Guest — progress is saved on this device only')}</p>
              )}
              <Link to="/settings#edit-profile" className="mt-1.5 inline-flex items-center rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-white/5">
                {t('Edit profile')}
              </Link>
            </div>
          </div>
          {!(configured && user) && (
            <Link to="/login" className="text-sm font-semibold text-accent hover:underline">{t('Sign in to save to your account')}</Link>
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5">{t('Level {n}', { n: levelForLessons(done).level })}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">{xp} XP</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">{t('{n}-day streak', { n: studyStreak(state) })}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">{done} / {TOTAL_LESSONS} {t('Lessons done')}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">{t('Saved words')}: {state.bookmarks.length}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">{t('Badges')}: {unlocked} / {badges.length}</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-accent/25 bg-accent/[.05] p-3">
          <HorangiAvatar outfitId={equippedOutfit?.id} framed={!!equippedFrame} name={petNameOf(state)} species={petSpeciesOf(state)} className="h-14 w-14" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ivory">{t('XP Rewards Shop')}</p>
            <p className="text-xs text-slate-400">{t('Earn XP to unlock themes, pet outfits, titles and streak freezes.')}</p>
          </div>
          <Link to="/shop" className="inline-flex min-h-10 items-center rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent hover:bg-accent/20">
            {t('Open shop')}
          </Link>
        </div>

        <ProgressBar value={percent} label={t('Course progress')} />

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">{t('Badges')}</h2>
            <Link to="/achievements" className="text-xs font-semibold text-accent hover:underline">
              {t('See all')}
            </Link>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {badges.filter((b) => b.unlocked).slice(-3).reverse().concat(badges.filter((b) => !b.unlocked)).slice(0, 3).map((b) => (
              <li
                key={b.id}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                  b.unlocked ? 'border-accent/40 bg-accent/10 text-white' : 'border-white/10 text-slate-500'
                }`}
              >
                <CheckCircle2 size={16} className={b.unlocked ? 'text-accent' : 'text-slate-600'} />
                {t(b.title)}
                <span className="ml-auto text-xs">{b.unlocked ? t('Unlocked') : t('Locked')}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <PetCard />

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">{t('Saved words')}</h2>
          <p className="mt-1 text-sm text-slate-400">{t('Every word you bookmark, with search and CSV or Anki export.')}</p>
        </div>
        <Link to="/saved" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08]">
          {t('Open saved words')}
        </Link>
      </Card>

      <WeekRecap />

      <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
        <div>
          <h2 className="text-sm font-bold">{t('Final exam and certificate')}</h2>
          <p className="text-xs text-slate-400">
            {passedFinal(state)
              ? t('You have passed the final exam. Your certificate is ready.')
              : courseComplete(state)
                ? t('All 60 lessons are complete. Take the final exam to earn your certificate.')
                : t('Complete all {total} lessons to unlock the final exam ({done} of {total} done).', { total: TOTAL_LESSONS, done })}
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/final" className="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/5">{t('Final exam')}</Link>
          <Link to="/certificate" className="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/5">{t('Certificate')}</Link>
        </div>
      </Card>

      <AdSlot placement="profile" className="mx-auto max-w-3xl" />

      <InviteFriendsCard />

      <ShareProgressCard compact />

      <DonateCard />

      {configured && user && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">{t('Sign out')}</h2>
            <p className="text-sm text-slate-400">{t('Your progress stays in your account. Sign in again to continue.')}</p>
          </div>
          <Button variant="secondary" onClick={handleSignOut}>
            <LogOut size={16} /> {t('Sign out')}
          </Button>
        </Card>
      )}
    </div>
  );
}

