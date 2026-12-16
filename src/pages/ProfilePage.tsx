import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Download, LogOut, Trash2, Upload, Award, BookOpen, Bookmark, Zap, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Avatar } from '../components/Avatar';
import { AdSlot } from '../components/AdSlot';
import { WeekRecap } from '../components/WeekRecap';
import { ShareProgressCard } from '../components/ShareProgressCard';
import { Button, Card, ProgressBar, useToast } from '../components/ui';
import { useAvatar } from '../hooks/useAvatar';
import { TOTAL_LESSONS, completedDays, courseComplete, passedFinal, totalXp, validateImport } from '../utils/progressState';
import { achievementsFor } from '../lib/achievements';
import { deleteRemoteProgress } from '../services/progressService';

export default function ProfilePage() {
  const { user, configured, fullName, updateName, signOut } = useAuth();
  const { state, replaceState, resetState } = useProgress();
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

  const handleSignOut = async () => {
    await signOut();
    show(t('You have been signed out.'), 'info');
    navigate('/');
  };
  const [name, setName] = useState(fullName);
  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // The name arrives asynchronously from the profile row, so keep the field in step with it.
  useEffect(() => {
    setName(fullName);
  }, [fullName]);

  const trimmedName = name.trim();
  const nameUnchanged = trimmedName === fullName.trim();

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!trimmedName) return;
    setSaving(true);
    setSavedNote(null);
    const err = await updateName(trimmedName);
    setSaving(false);
    if (err) {
      show(err, 'error');
      return;
    }
    setName(trimmedName);
    setSavedNote(t('Saved. Your display name is now {name}.', { name: trimmedName }));
    show(t('Profile updated.'), 'success');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hangul-60-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    show(t('Progress exported.'), 'success');
  };

  const importJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      show(t('That file is too large to be a progress file.'), 'error');
      return;
    }
    try {
      const parsed = validateImport(JSON.parse(await file.text()));
      if (typeof parsed === 'string') {
        show(parsed, 'error');
        return;
      }
      replaceState(parsed);
      show(t('Progress imported.'), 'success');
    } catch {
      show(t('The file is not valid JSON.'), 'error');
    }
  };

  const doReset = async () => {
    setResetting(true);
    try {
      if (configured && user) await deleteRemoteProgress(user.id);
      resetState();
      show(t('Progress has been reset.'), 'info');
    } catch (err) {
      show(t('Reset failed: {message}', { message: err instanceof Error ? err.message : t('unknown error') }), 'error');
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">{t('Your account')}</p>
        <h1 className="mt-2 text-[2.4rem] font-semibold leading-tight text-ivory">{t('Profile')}</h1>
      </div>

      <WeekRecap />

      <ShareProgressCard />

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">{t('Final exam and certificate')}</h2>
          <p className="text-sm text-slate-400">
            {passedFinal(state)
              ? t('You have passed the final exam. Your certificate is ready.')
              : courseComplete(state)
                ? t('All 60 lessons are complete. Take the final exam to earn your certificate.')
                : t('Complete all {total} lessons to unlock the final exam ({done} of {total} done).', { total: TOTAL_LESSONS, done })}
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/final" className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/5">{t('Final exam')}</Link>
          <Link to="/certificate" className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/5">{t('Certificate')}</Link>
        </div>
      </Card>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar preset={avatar.preset} initials={avatar.initials} hue={avatar.hue} size={64} />
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{displayName}</p>
              <p className="truncate text-sm text-slate-400">
                {configured && user ? user.email : t('Guest — progress is saved on this device only')}
              </p>
            </div>
          </div>
          {!(configured && user) && (
            <Link to="/login" className="text-sm font-semibold text-accent hover:underline">{t('Sign in to save to your account')}</Link>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={<BookOpen size={18} />} label={t('Lessons done')} value={`${done} / ${TOTAL_LESSONS}`} />
          <Stat icon={<Zap size={18} />} label={t('Total XP')} value={String(xp)} />
          <Stat icon={<Bookmark size={18} />} label={t('Saved words')} value={String(state.bookmarks.length)} />
          <Stat icon={<Award size={18} />} label={t('Badges')} value={`${unlocked} / ${badges.length}`} />
        </div>

        <ProgressBar value={percent} label={t('Course progress')} />

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">{t('Badges')}</h2>
            <Link to="/achievements" className="text-xs font-semibold text-accent hover:underline">
              {t('View achievements')}
            </Link>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {badges.map((b) => (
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

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar preset={avatar.preset} initials={avatar.initials} hue={avatar.hue} size={56} />
          <div className="min-w-0">
            <h2 className="font-bold">{t('Change Avatar or Set Avatar')}</h2>
            <p className="text-sm text-slate-400">{t('Choose a pre-designed avatar for your profile.')}</p>
          </div>
        </div>
        <Link
          to="/profile/avatar"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t('Choose avatar')} <ArrowRight size={15} />
        </Link>
      </Card>

      {configured && user && (
        <Card>
          <form onSubmit={saveName} className="space-y-3">
            <label className="block text-sm">
              <span className="text-slate-300">{t('Display name')}</span>
              <input
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 outline-none focus:border-accent"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSavedNote(null);
                }}
                maxLength={80}
              />
            </label>
            <p className="text-xs text-slate-500">Email: {user.email}</p>
            {savedNote && (
              <p role="status" className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">{savedNote}</p>
            )}
            <Button type="submit" disabled={saving || !trimmedName || nameUnchanged}>
              {saving ? t('Saving…') : nameUnchanged && savedNote ? t('Saved') : t('Save profile')}
            </Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex h-full flex-col gap-3">
          <div>
            <h2 className="font-bold">{t('Settings')}</h2>
            <p className="mt-1 text-sm text-slate-400">{t('Audio, language, notifications and appearance. Saved on this device; never touches your progress.')}</p>
          </div>
          <Link to="/settings" className="mt-auto inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            {t('Open settings')}
          </Link>
        </Card>

        <Card className="flex h-full flex-col gap-3">
          <div>
            <h2 className="font-bold">{t('Saved words')}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {t('Every word you bookmark, with search and CSV or Anki export.')}
            </p>
          </div>
          <Link to="/saved" className="mt-auto inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            {t('Open saved words')}
          </Link>
        </Card>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card className="space-y-4">
          <div>
            <h2 className="font-bold">{t('Your progress file')}</h2>
            <p className="text-sm text-slate-400">{t('Export a backup as JSON, or restore from one. Imported files are checked before use.')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={exportJson}>
              <Download size={16} /> {t('Export JSON')}
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> {t('Import JSON')}
            </Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
          </div>
        </Card>

        <Card className="space-y-4 border-red-500/20">
          <div>
            <h2 className="font-bold text-red-300">{t('Reset progress')}</h2>
            <p className="text-sm text-slate-400">
              {t('This deletes all lesson progress, test scores, bookmarks and study history')}
              {configured && user ? t(' on this device and in your account') : t(' on this device')}
              {t('. It cannot be undone.')}
            </p>
          </div>
          {!confirmReset ? (
            <Button variant="danger" onClick={() => setConfirmReset(true)}>
              <Trash2 size={16} /> {t('Reset progress…')}
            </Button>
          ) : (
            <div role="alertdialog" aria-labelledby="reset-title" className="space-y-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
              <p id="reset-title" className="font-semibold">{t('Are you sure you want to delete all progress?')}</p>
              <div className="flex gap-3">
                <Button variant="danger" onClick={doReset} disabled={resetting}>
                  {resetting ? t('Resetting…') : t('Yes, reset everything')}
                </Button>
                <Button variant="secondary" onClick={() => setConfirmReset(false)}>{t('Cancel')}</Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <AdSlot placement="profile" className="mx-auto max-w-3xl" />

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

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center gap-2 text-xs text-slate-400">{icon} {label}</div>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}
