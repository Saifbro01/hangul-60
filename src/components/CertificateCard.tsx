import { useSettings } from '../contexts/SettingsContext';

/**
 * The certificate itself, shared by the owner's page and the public share
 * view. Explicit hex colours on purpose: theme tokens remap slate-* to pale
 * dark-theme values, which washed this card out on white. It must read the
 * same on screen and in print.
 */
export function CertificateCard({
  name,
  score,
  dateLabel,
  id,
}: {
  name: string;
  score: number;
  dateLabel: string;
  id: string;
}) {
  const { t } = useSettings();
  return (
    <div className="mx-auto max-w-3xl rounded-3xl border-[6px] border-double border-[#b45309] bg-white p-10 text-center text-[#1c1917] shadow-xl print:shadow-none">
      <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#57534e]">HANGUL 60</p>
      <h1 className="mt-4 text-3xl font-extrabold">{t('Certificate of Completion')}</h1>
      <p className="mt-8 text-[#44403c]">{t('This certifies that')}</p>
      <p className="mt-2 text-3xl font-bold">{name}</p>
      <p className="mx-auto mt-6 max-w-xl text-[#292524]">
        {t('has completed the 60-day Korean course: Hangul, vocabulary, grammar, listening, speaking and TOPIK I foundations, and passed the final exam with {score}%.', { score })}
      </p>
      <p className="mt-10 text-sm text-[#57534e]">{dateLabel}</p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#57534e]">
        {t('Reference ID')}: {id}
      </p>
    </div>
  );
}

/** Localised long date from a YYYY-MM-DD completion date. */
export function certificateDateLabel(date: string, language: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
