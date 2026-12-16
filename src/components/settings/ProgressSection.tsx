import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useProgress } from '../../contexts/ProgressContext';
import { useSettings } from '../../contexts/SettingsContext';
import { Button, useToast } from '../ui';
import { validateImport } from '../../utils/progressState';
import { deleteRemoteProgress } from '../../services/progressService';

/** Progress file export/import and reset — lives in Settings only. */
export function ProgressSection() {
  const { user, configured } = useAuth();
  const { state, replaceState, resetState } = useProgress();
  const { t } = useSettings();
  const { show } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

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
    <div className="space-y-5">
      <div className="space-y-3">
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
      </div>

      <div className="space-y-3 border-t border-red-500/20 pt-5">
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
      </div>
    </div>
  );
}
