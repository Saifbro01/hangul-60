import { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { QUOTES, QUOTE_INTERVAL_MS, nextQuoteIndex, quoteText } from '../lib/quotes';

/**
 * A random motivational line that fades to a new one on a timer.
 * It is intentionally not an aria-live region: the text changing on its own
 * should not interrupt screen readers.
 */
export function MotivationQuote({ className = '' }: { className?: string }) {
  const { settings } = useSettings();
  const [index, setIndex] = useState(() => Math.floor(Math.random() * QUOTES.length));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => nextQuoteIndex(QUOTES.length, current));
    }, QUOTE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const quote = QUOTES[index] ?? QUOTES[0];

  return (
    <p key={index} data-testid="motivation-quote" className={`quote-in min-h-10 ${className}`} lang={settings.language}>
      {quoteText(quote, settings.language)}
    </p>
  );
}
