import { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { QUOTES, QUOTE_INTERVAL_MS, nextQuoteIndex, quoteText } from '../lib/quotes';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A random motivational line that fades to a new one on a timer.
 * It is intentionally not an aria-live region: the text changing on its own
 * should not interrupt screen readers. Reduced-motion users keep one stable line.
 */
export function MotivationQuote({ className = '' }: { className?: string }) {
  const { settings } = useSettings();
  const [index, setIndex] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => nextQuoteIndex(QUOTES.length, current));
    }, QUOTE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const quote = QUOTES[index] ?? QUOTES[0];

  return (
    <p key={index} data-testid="motivation-quote" className={`quote-in min-h-10 ${className}`} lang={settings.language}>
      {quoteText(quote, settings.language)}
    </p>
  );
}
