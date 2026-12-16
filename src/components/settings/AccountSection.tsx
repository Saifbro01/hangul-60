import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, KeyRound, LogOut, Mail, Trash2, UserRound } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useProgress } from '../../contexts/ProgressContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../ui';
import {
  clearLocalAccountData,
  deleteMyAccount,
  isDeleteConfirmation,
  isMissingDeleteFunction,
} from '../../services/accountService';

/**
 * Signed-in account controls: password change and self-serve account
 * deletion. Deletion calls the delete_my_account RPC (migration 0013),
 * which removes the auth user and cascades to all of their data. If that
 * RPC is not available yet, nothing is deleted and the student is told so.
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
  const [deleteWord, setDeleteWord] = useState('');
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

  const deleteAccount = async () => {
    if (!isDeleteConfirmation(deleteWord)) return;
    setDeleting(true);
    try {
      // Server first, all-or-nothing: the RPC deletes the auth user and
      // cascades to profile, progress, push subscriptions and Day 61+.
      // Local data is only cleared after that succeeds.
      await deleteMyAccount();
      clearLocalAccountData(user.id);
      resetState();
      await signOut();
      show(t('Your account and all your data have been permanently deleted.'), 'info');
      navigate('/');
    } catch (error) {
      if (isMissingDeleteFunction(error)) {
        show(
          t('Account deletion is not switched on yet. Nothing was deleted — please try again later.'),
          'error',
        );
      } else {
        const message =
          error && typeof error === 'object' && 'message' in error
            ? String((error as { message: unknown }).message)
            : t('unknown error');
        show(`${t('Delete failed')}: ${message}`, 'error');
      }
      setDeleting(false);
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
          <AlertTriangle size={15} /> {t('Delete account')}
        </p>
        <p className="text-xs leading-relaxed text-slate-400">
          {t(
            'Permanently deletes your account, email login, profile, lesson progress, quiz attempts, bookmarks, study history and reminders — on this device and on the server. This cannot be undone.',
          )}
        </p>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
          >
            <Trash2 size={15} /> {t('Delete account…')}
          </button>
        ) : (
          <div role="alertdialog" aria-label={t('Confirm deleting your account')} className="space-y-3">
            <p className="text-sm font-semibold text-red-200">
              {t('Delete your account and all your data forever? This cannot be undone.')}
            </p>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">
                {t('Type DELETE to confirm')}
              </span>
              <input
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={deleteWord}
                onChange={(event) => setDeleteWord(event.target.value)}
                placeholder="DELETE"
                className="w-full rounded-xl border border-red-400/30 bg-black/20 px-3 py-2.5 text-sm tracking-widest text-ivory focus:border-red-400/60 focus:outline-none"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={deleteAccount}
                disabled={deleting || !isDeleteConfirmation(deleteWord)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-500/20 px-4 py-2 text-sm font-bold text-red-100 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {deleting ? t('Deleting…') : t('Yes, delete my account')}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setConfirmDelete(false);
                  setDeleteWord('');
                }}
                className="inline-flex min-h-10 items-center rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                {t('Cancel')}
              </button>
            </div>
          </div>
        )}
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
