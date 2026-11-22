import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { Button, Card, useToast } from '../components/ui';
import { validateImport } from '../utils/progressState';
import { deleteRemoteProgress } from '../services/progressService';

export default function ProfilePage() {
  const { user, configured, fullName, updateName } = useAuth();
  const { state, replaceState, resetState } = useProgress();
  const { show } = useToast();
  const [name, setName] = useState(fullName);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const err = await updateName(name);
    setSaving(false);
    if (err) show(err, 'error');
    else show('Profile updated.', 'success');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hangul-60-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    show('Progress exported.', 'success');
  };

  const importJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      show('That file is too large to be a progress file.', 'error');
      return;
    }
    try {
      const parsed = validateImport(JSON.parse(await file.text()));
      if (typeof parsed === 'string') {
        show(parsed, 'error');
        return;
      }
      replaceState(parsed);
      show('Progress imported.', 'success');
    } catch {
      show('The file is not valid JSON.', 'error');
    }
  };

  const doReset = async () => {
    setResetting(true);
    try {
      if (configured && user) await deleteRemoteProgress(user.id);
      resetState();
      show('Progress has been reset.', 'info');
    } catch (err) {
      show(`Reset failed: ${err instanceof Error ? err.message : 'unknown error'}`, 'error');
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Profile</h1>

      {configured && user && (
        <Card>
          <form onSubmit={saveName} className="space-y-3">
            <label className="block text-sm">
              <span className="text-slate-300">Display name</span>
              <input
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 outline-none focus:border-accent"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
              />
            </label>
            <p className="text-xs text-slate-500">Email: {user.email}</p>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
          </form>
        </Card>
      )}

      <Card className="space-y-4">
        <div>
          <h2 className="font-bold">Your progress file</h2>
          <p className="text-sm text-slate-400">Export a backup as JSON, or restore from one. Imported files are checked before use.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={exportJson}>
            <Download size={16} /> Export JSON
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Import JSON
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
        </div>
      </Card>

      <Card className="space-y-4 border-red-500/20">
        <div>
          <h2 className="font-bold text-red-300">Reset progress</h2>
          <p className="text-sm text-slate-400">
            This deletes all lesson progress, test scores, bookmarks and study history
            {configured && user ? ' on this device and in your account' : ' on this device'}. It cannot be undone.
          </p>
        </div>
        {!confirmReset ? (
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            <Trash2 size={16} /> Reset progress…
          </Button>
        ) : (
          <div role="alertdialog" aria-labelledby="reset-title" className="space-y-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
            <p id="reset-title" className="font-semibold">Are you sure you want to delete all progress?</p>
            <div className="flex gap-3">
              <Button variant="danger" onClick={doReset} disabled={resetting}>
                {resetting ? 'Resetting…' : 'Yes, reset everything'}
              </Button>
              <Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
