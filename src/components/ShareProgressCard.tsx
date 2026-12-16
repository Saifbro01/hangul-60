import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Facebook, Share2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, useToast } from './ui';
import { completedDays, studyStreak, totalXp, TOTAL_LESSONS } from '../utils/progressState';
import { equippedReward } from '../lib/rewards';
import { petNameOf, petSpeciesInfo, petSpeciesOf } from '../lib/pet';
import {
  SITE_URL,
  buildShareCardData,
  drawShareCard,
  facebookShareUrl,
  shareCardFilename,
  shareCardText,
} from '../lib/shareCard';

/**
 * "Share your progress" card: a live preview of the generated PNG
 * (streak / XP / lessons / level with your pet), plus Web Share (with the
 * image file where supported), a Facebook sharer link and PNG download.
 * Everything is generated on-device; nothing is uploaded.
 */
export function ShareProgressCard({ compact = false }: { compact?: boolean } = {}) {
  const { fullName, user } = useAuth();
  const { state } = useProgress();
  const { t, settings } = useSettings();
  const { show } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sharing, setSharing] = useState(false);
  const language = settings.language === 'bn' ? 'bn' : 'en';

  const data = useMemo(
    () =>
      buildShareCardData({
        name: fullName || user?.email?.split('@')[0] || 'Learner',
        streak: studyStreak(state),
        xp: totalXp(state),
        lessonsDone: completedDays(state).length,
        totalLessons: TOTAL_LESSONS,
        petName: petNameOf(state),
        petSpecies: petSpeciesOf(state),
        petKorean: petSpeciesInfo(petSpeciesOf(state)).korean,
        outfitId: equippedReward(state, 'outfit', totalXp(state))?.id ?? null,
      }),
    [fullName, user, state],
  );

  // The preview IS the generated image, so what learners see is what ships.
  useEffect(() => {
    if (canvasRef.current) drawShareCard(canvasRef.current, data, language);
  }, [data, language]);

  const canvasBlob = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve(null);
      drawShareCard(canvas, data, language);
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });

  const download = async () => {
    const blob = await canvasBlob();
    if (!blob) {
      show(t('Could not create the image. Please try again.'), 'error');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = shareCardFilename();
    a.click();
    URL.revokeObjectURL(url);
    show(t('Progress card downloaded.'), 'success');
  };

  const share = async () => {
    const text = shareCardText(data, language);
    setSharing(true);
    try {
      const blob = await canvasBlob();
      const file = blob ? new File([blob], shareCardFilename(), { type: 'image/png' }) : null;
      if (file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Hangul 60', text, files: [file] });
      } else if (typeof navigator.share === 'function') {
        await navigator.share({ title: 'Hangul 60', text, url: SITE_URL });
      } else {
        await navigator.clipboard.writeText(text);
        show(t('Share text copied — paste it anywhere, or download the image.'), 'success');
      }
    } catch {
      // The learner closed the share sheet; nothing to report.
    } finally {
      setSharing(false);
    }
  };

  return (
    <Card className={compact ? "space-y-3 p-4" : "space-y-4"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{t('Share your progress')}</p>
          <h2 className="mt-1.5 text-lg font-semibold text-ivory">{t('Progress card')}</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[#8f897d]">
            {t('A picture of your streak, XP and lessons — made on your device, ready to share.')}
          </p>
        </div>
        <span className="rounded-full border border-accent/30 bg-accent/[.09] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#e8cfa2]">
          {t('Level {n}', { n: data.level })}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={1200}
        height={630}
        role="img"
        aria-label={t('Your Hangul 60 progress card: {done} of {total} lessons, {streak} day streak, {xp} XP', {
          done: data.lessonsDone,
          total: data.totalLessons,
          streak: data.streak,
          xp: data.xp,
        })}
        className={compact ? "mx-auto h-auto w-full max-w-sm rounded-xl border border-white/[.08]" : "h-auto w-full rounded-2xl border border-white/[.08]"}
      />

      <div className="flex flex-wrap gap-2.5">
        <Button onClick={share} disabled={sharing} className="flex-1 sm:flex-none">
          <Share2 size={16} aria-hidden="true" /> {t('Share')}
        </Button>
        <a
          href={facebookShareUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[rgba(233,206,160,.22)] bg-white/[.035] px-5 py-2.5 text-sm font-bold text-ivory transition hover:border-[rgba(233,206,160,.42)] hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none"
        >
          <Facebook size={16} aria-hidden="true" /> Facebook
        </a>
        <Button variant="secondary" onClick={download} className="flex-1 sm:flex-none">
          <Download size={16} aria-hidden="true" /> {t('Download PNG')}
        </Button>
      </div>
      <p className="text-[11px] leading-relaxed text-[#8f897d]">
        {t('Tip: download the image, then attach it to your Facebook post for the full card.')}
      </p>
    </Card>
  );
}
