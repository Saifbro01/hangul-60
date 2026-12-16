import { useMemo } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { shareQrPath } from '../lib/certificate';

/**
 * The certificate itself, shared by the owner's page and the public share
 * view. Explicit hex colours on purpose: theme tokens remap slate-* to pale
 * dark-theme values, which washed this card out on white. It must read the
 * same on screen and in print — cream paper, gold double border with corner
 * ornaments, a seal, and the per-learner QR code in the corner that scans
 * straight to this certificate's public verification page.
 */
export function CertificateCard({
  name,
  score,
  dateLabel,
  id,
  shareUrl,
}: {
  name: string;
  score: number;
  dateLabel: string;
  id: string;
  /** Public verification URL encoded in the QR code printed on the certificate. */
  shareUrl?: string;
}) {
  const { t } = useSettings();
  const qr = useMemo(() => (shareUrl ? shareQrPath(shareUrl) : null), [shareUrl]);

  const corner = 'pointer-events-none absolute h-10 w-10 border-[#b45309]';
  return (
    <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[4px] border-[3px] border-[#92400e] bg-[#fffdf5] p-3 text-center text-[#1c1917] shadow-[0_24px_60px_-24px_rgba(146,64,14,0.45)] print:shadow-none">
      <div className="relative border border-[#d6a94f] px-6 py-10 sm:px-12">
        <span aria-hidden="true" className={`${corner} left-2 top-2 border-l-2 border-t-2`} />
        <span aria-hidden="true" className={`${corner} right-2 top-2 border-r-2 border-t-2`} />
        <span aria-hidden="true" className={`${corner} bottom-2 left-2 border-b-2 border-l-2`} />
        <span aria-hidden="true" className={`${corner} bottom-2 right-2 border-b-2 border-r-2`} />

        <p className="text-[11px] font-bold uppercase tracking-[0.45em] text-[#92400e]">HANGUL 60</p>
        <p aria-hidden="true" className="mt-3 text-lg tracking-[0.6em] text-[#b45309]">한 글</p>
        <h1
          className="mt-3 text-3xl font-extrabold leading-tight text-[#292524] sm:text-4xl"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          {t('Certificate of Completion')}
        </h1>
        <div aria-hidden="true" className="mx-auto mt-5 flex max-w-xs items-center gap-3">
          <span className="h-px flex-1 bg-[#d6a94f]" />
          <span className="h-2 w-2 rotate-45 bg-[#b45309]" />
          <span className="h-px flex-1 bg-[#d6a94f]" />
        </div>

        <p className="mt-8 text-sm uppercase tracking-[0.25em] text-[#57534e]">{t('This certifies that')}</p>
        <p
          className="mx-auto mt-3 max-w-xl border-b border-[#e7d9b8] pb-3 text-3xl font-bold text-[#1c1917] sm:text-4xl"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          {name}
        </p>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-[#44403c]">
          {t('has completed the 60-day Korean course: Hangul, vocabulary, grammar, listening, speaking and TOPIK I foundations, and passed the final exam with {score}%.', { score })}
        </p>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-6 text-left">
          <div className="min-w-36">
            <p className="text-sm font-semibold text-[#292524]">{dateLabel}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#78716c]">
              {t('Reference ID')}: {id}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="mx-auto flex h-24 w-24 shrink-0 rotate-[-8deg] flex-col items-center justify-center rounded-full border-[3px] border-double border-[#b45309] bg-[#fdf3d8] text-[#92400e] shadow-inner"
          >
            <span className="text-xl font-extrabold leading-none">한글</span>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.3em]">Hangul 60</span>
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em]">★ ★ ★</span>
          </div>

          {qr ? (
            <div className="flex min-w-36 flex-col items-end gap-1.5 text-right">
              <svg
                viewBox={`0 0 ${qr.size} ${qr.size}`}
                width={104}
                height={104}
                role="img"
                aria-label={t('Scan to verify this certificate')}
                className="rounded-md border border-[#e7d9b8] bg-white p-1"
                shapeRendering="crispEdges"
              >
                <rect width={qr.size} height={qr.size} fill="#ffffff" />
                <path d={qr.path} fill="#1c1917" />
              </svg>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#92400e]">
                {t('Scan to verify this certificate')}
              </p>
            </div>
          ) : (
            <div className="min-w-36" />
          )}
        </div>

        <p className="mt-8 text-center text-[11px] tracking-[0.2em] text-[#a8a29e]">
          hangul60.pages.dev
        </p>
      </div>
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
