import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Award, BarChart3, BellRing, Compass, Languages, Palette, ShieldCheck, Volume2 } from 'lucide-react';
import { Button, Card, useToast } from '../components/ui';
import { AppearanceSection } from '../components/theme/AppearanceSection';
import { AudioSection } from '../components/settings/AudioSection';
import { LanguageSection } from '../components/settings/LanguageSection';
import { NotificationsSection } from '../components/settings/NotificationsSection';
import { AccountSection } from '../components/settings/AccountSection';
import { ProgressSection } from '../components/settings/ProgressSection';
import { Avatar } from '../components/Avatar';
import { useAvatar } from '../hooks/useAvatar';
import { InstallSection } from '../components/settings/InstallSection';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { TOUR_REPLAY_EVENT } from '../lib/tour';
import { PetCard } from '../components/PetCard';
import { isOwnerEmail } from '../lib/adminStats';

/**
 * Settings page. Public so guests and signed-in users both get theme,
 * audio, language and reminder controls. Learning progress is never touched.
 */
export default function SettingsPage() {
  const { t } = useSettings();
  const { configured, user, fullName, updateName } = useAuth();
  const { show } = useToast();
  const [name, setName] = useState(fullName);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setName(fullName); }, [fullName]);
  useEffect(() => {
    if (window.location.hash.includes('edit-profile')) {
      document.getElementById('edit-profile')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);
  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    const err = await updateName(trimmed);
    setSaving(false);
    if (err) show(err, 'error'); else show(t('Profile updated.'), 'success');
  };
  const avatar = useAvatar(fullName || user?.email?.split('@')[0] || 'Guest');
  return (
    <div className="grain relative min-h-dvh bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="rule-grid" aria-hidden="true" />
      <main className="relative z-10 mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-11">
        <div className="space-y-6">
          <div>
            <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white">
              <ArrowLeft size={16} /> {t('Back')}
            </Link>
            <p className="eyebrow mt-3 flex items-center gap-2"><Palette size={12} /> {t('Settings')}</p>
            <h1 className="mt-1 text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">{t('Settings')}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              {t('Personalize how HANGUL 60 looks, sounds and speaks. Nothing here changes your learning progress.')}
            </p>
          </div>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-accent">
                <Compass size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ivory">{t('Your suggested plan')}</p>
                <p className="text-xs text-slate-400">{t('Retake the 3 questions to update your suggested topics.')}</p>
              </div>
            </div>
            <Link to="/start" className="text-sm font-semibold text-accent hover:underline">
              {t('Change answers')}
            </Link>
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-accent">
                <Compass size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ivory">{t('Welcome tour')}</p>
                <p className="text-xs text-slate-400">{t('Let Horangi show you the main features again.')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(TOUR_REPLAY_EVENT))}
              className="text-sm font-semibold text-accent hover:underline"
            >
              {t('Watch tour again')}
            </button>
          </Card>

          {isOwnerEmail(user?.email) && (
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-accent">
                  <BarChart3 size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ivory">{t('Admin dashboard')}</p>
                  <p className="text-xs text-slate-400">{t('See learners, visits and learning numbers.')}</p>
                </div>
              </div>
              <Link to="/admin" className="text-sm font-semibold text-accent hover:underline">
                {t('Open admin dashboard')}
              </Link>
            </Card>
          )}

          <PetCard compact />

          <Card className="p-6 md:p-7">
            <AudioSection />
          </Card>

          <Card className="p-6 md:p-7">
            <LanguageSection />
          </Card>

          <Card className="p-6 md:p-7">
            <NotificationsSection />
          </Card>

          <Card className="p-6 md:p-7">
            <InstallSection />
          </Card>

          <div id="edit-profile" className="scroll-mt-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar preset={avatar.preset} initials={avatar.initials} hue={avatar.hue} size={44} />
                <div className="min-w-0">
                  <h2 className="text-sm font-bold">{t('Edit profile')}</h2>
                  {configured && user && <p className="truncate text-xs text-slate-400">Email: {user.email}</p>}
                </div>
              </div>
              <Link to="/profile/avatar" className="text-sm font-semibold text-accent hover:underline">
                {t('Choose avatar')}
              </Link>
            </div>
            {configured && user && (
              <form onSubmit={saveName} className="flex flex-wrap items-end gap-3">
                <label className="min-w-52 flex-1 text-sm">
                  <span className="text-slate-300">{t('Display name')}</span>
                  <input className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 outline-none focus:border-accent" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
                </label>
                <Button type="submit" disabled={saving || !name.trim() || name.trim() === fullName.trim()}>
                  {saving ? t('Saving…') : t('Save profile')}
                </Button>
              </form>
            )}
          </Card>
          </div>

          <Card className="p-6 md:p-7">
            <ProgressSection />
          </Card>

          {configured && user && (
            <Card className="p-6 md:p-7">
              <AccountSection />
            </Card>
          )}

          <Card className="p-6 md:p-7">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <Palette size={18} />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-ivory">{t('Appearance')}</h2>
                  <p className="text-sm text-slate-400">{t('Theme and colours')}</p>
                </div>
              </div>
              <AppearanceSection />
            </div>
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-accent">
                <Award size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ivory">{t('Achievements')}</p>
                <p className="text-xs text-slate-400">{t('Milestones on your Korean journey')}</p>
              </div>
            </div>
            <Link to="/achievements" className="text-sm font-semibold text-accent hover:underline">
              {t('View achievements')}
            </Link>
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-accent">
                <ShieldCheck size={17} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ivory">{t('Privacy and terms')}</p>
                <p className="text-xs text-slate-400">{t('What we store, and the rules for using HANGUL 60')}</p>
              </div>
            </div>
            <div className="flex gap-4 text-sm font-semibold">
              <Link to="/privacy" className="text-accent hover:underline">{t('Privacy Policy')}</Link>
              <Link to="/terms" className="text-accent hover:underline">{t('Terms of Use')}</Link>
            </div>
          </Card>

          <div className="flex flex-wrap gap-3 text-sm">
            <Link to="/dashboard" className="text-accent hover:underline">{t('Go to dashboard')}</Link>
            <Link to="/" className="text-accent hover:underline">{t('Home')}</Link>
            <span className="inline-flex items-center gap-1.5 text-slate-600"><Volume2 size={12} /> <Languages size={12} /> <BellRing size={12} /></span>
          </div>
        </div>
      </main>
    </div>
  );
}
