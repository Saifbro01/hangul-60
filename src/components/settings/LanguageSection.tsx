import { Check, Languages } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { LANGUAGES, type Language } from '../../lib/i18n';

/** English / Bangla interface language switch. */
export function LanguageSection() {
  const { settings, setLanguage, t } = useSettings();

  return (
    <section aria-labelledby="language-settings-title" className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Languages size={18} />
        </span>
        <div>
          <h2 id="language-settings-title" className="text-lg font-semibold text-ivory">{t('Language')}</h2>
          <p className="text-sm text-slate-400">{t('Menus, buttons and settings')}</p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-slate-400">{t('Choose the language used for menus, buttons and settings. Lessons are available in Bangla and English.')}</p>

      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-labelledby="language-settings-title">
        {LANGUAGES.map((language) => {
          const active = settings.language === language.id;
          return (
            <button
              key={language.id}
              type="button"
              aria-pressed={active}
              onClick={() => setLanguage(language.id as Language)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? 'border-accent/50 bg-accent/10 text-ivory'
                  : 'border-white/10 bg-white/[.025] text-slate-300 hover:border-white/20 hover:bg-white/[.05]'
              }`}
            >
              <span>
                <span className="block text-sm font-semibold">{language.native}</span>
                <span className="mt-0.5 block text-xs text-slate-400">{language.label}</span>
              </span>
              {active && <Check size={17} className="text-accent" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        {t('Saved on this device and to your profile. A new device starts in English.')}
      </p>
    </section>
  );
}
