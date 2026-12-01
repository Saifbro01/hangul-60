import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from './ui';

/**
 * Share the course link: copy, WhatsApp, Facebook, and the device share sheet where it exists.
 * The link is the public site address (no personal data is added).
 */
export function ShareButtons({ text }: { text: string }) {
  const { show } = useToast();
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}${window.location.pathname}`;
  const message = `${text} ${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      show('Link copied.', 'success');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      show('Could not copy the link.', 'error');
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: 'HANGUL 60', text, url });
    } catch {
      // The user closed the share sheet; nothing to report.
    }
  };

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const link =
    'inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:-translate-y-0.5 hover:bg-white/5';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={copy} className={link}>
        {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy link'}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        Facebook
      </a>
      {canShare && (
        <button type="button" onClick={nativeShare} className={link}>
          <Share2 size={16} /> More
        </button>
      )}
    </div>
  );
}
