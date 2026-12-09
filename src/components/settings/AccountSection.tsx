import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, KeyRound, LogOut, Mail, Trash2, UserRound } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useProgress } from '../../contexts/ProgressContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../ui';
import { clearRemoteProfile, deleteRemoteProgress } from '../../services/progressService';

/**
 * Signed-in account controls: password change and a data wipe.
 * A full auth-user delete needs the service role key or an edge function, so
 * this clears every row the browser is allowed to touch and says so honestly.
 */
export function AccountSection() {
  const { user, configured, signOut, setNewPassword, fullName } = useAuth();
  const { resetState } = useProgress();
  const { t } = useSettings();
  const { show } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!configured || !user) return null;

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      show(t('Use at least 8 characters for the new password.'), 'error');
      return;
    }
    if (password !== confirm) {
      show(t('The two passwords do not match.'), 'error');
      return;
    }
    setSaving(true);
    const error = await setNewPassword(password);
    setSaving(false);
    if (error) {
      show(error, 'error');
      return;
    }
    setPassword('');
    setConfirm('');
    show(t('Password updated.'), 'success');
  };

  const deleteData = async () => {
    setDeleting(true);
    try {
      await deleteRemoteProgress(user.id);
      await clearRemoteProfile(user.id);
      resetState();
      await signOut();
      show(t('Your learning data and profile details have been deleted.'), 'info');
      navigate('/');
    } catch (error) {
      show(`${t('Delete failed')}: ${error instanceof Error ? error.message : t('unknown error')}`, 'error');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <UserRound size={18} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-ivory">{t('Account')}</h2>
          <p className="text-sm text-slate-400">{t('Password and personal data')}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-3 text-sm text-slate-300">
        <Mail size={15} className="shrink-0 text-slate-500" />
        <span className="min-w-0 truncate">{user.email}</span>
        {fullName && <span className="ml-auto hidden shrink-0 text-xs text-slate-500 sm:inline">{fullName}</span>}
      </div>

      <form onSubmit={changePassword} className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-ivory">
          <KeyRound size={15} className="text-accent" /> {t('Change password')}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-slate-400">{t('New password')}</span>
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-ivory focus:border-accent/50 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-400">{t('Confirm new password')}</span>
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-ivory focus:border-accent/50 focus:outline-none"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={saving || !password || !confirm}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? t('Saving…') : t('Update password')}
        </button>
      </form>

      <div className="space-y-3 rounded-xl border border-red-500/25 bg-red-500/[.04] p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-red-200">
          <AlertTriangle size={15} /> {t('Delete my data')}
        </p>
        <p className="text-xs leading-relaxed text-slate-400">
          {t(
            'Removes lesson progress, quiz attempts, bookmarks and study history from this device and your account, and clears your profile name and avatar. Your email login stays until the project owner removes it.',
          )}
        </p>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
          >
            <Trash2 size={15} /> {t('Delete my data…')}
          </button>
        ) : (
          <div role="alertdialog" aria-label={t('Confirm deleting all data')} className="space-y-3">
            <p className="text-sm font-semibold text-red-200">{t('Delete all learning data and profile details? This cannot be undone.')}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={deleteData}
                disabled={deleting}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-500/20 px-4 py-2 text-sm font-bold text-red-100 transition hover:bg-red-500/30 disabled:opacity-50"
              >
                {deleting ? t('Deleting…') : t('Yes, delete everything')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="inline-flex min-h-10 items-center rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
              >
                {t('Cancel')}
              </button>
            </div>
          </div>
        )}
        <p className="text-[11px] leading-relaxed text-slate-500">
          {t('To remove the email login itself, open a request at')}{' '}
          <a
            href="https://github.com/Saifbro01/hangul-60/issues"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-accent hover:underline"
          >
            github.com/Saifbro01/hangul-60
          </a>
          .
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/[.07] pt-4">
        <p className="text-sm text-slate-400">{t('Signed in — your progress syncs to this account.')}</p>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-white"
        >
          <LogOut size={15} /> {t('Sign out')}
        </button>
      </div>

      <p className="text-xs text-slate-600">
        <Link to="/privacy" className="hover:text-slate-400 hover:underline">
          {t('Privacy Policy')}
        </Link>
        {' · '}
        <Link to="/terms" className="hover:text-slate-400 hover:underline">
          {t('Terms of Use')}
        </Link>
      </p>
    </div>
  );
}
