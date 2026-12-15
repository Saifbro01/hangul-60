import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const APP_NAME = 'HANGUL 60';

/**
 * Heading text with spaces between elements, so a heading built from spans
 * ("From <span>한글</span> to conversation.") does not collapse into
 * "From 한글to conversation.".
 */
function headingText(heading: Element): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const text = node.textContent?.trim();
    if (text) parts.push(text);
    node = walker.nextNode();
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function currentTitle(): string {
  const heading = document.querySelector('main h1');
  const text = heading ? headingText(heading) : '';
  return text ? `${text} · ${APP_NAME}` : APP_NAME;
}

/** Keeps the document title and screen-reader page announcement in sync on route changes. */
export function RouteAnnouncer() {
  const location = useLocation();
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    // Pages are lazy-loaded, so on navigation the old page's heading is still
    // in the DOM when this effect runs — reading it immediately left the tab
    // title one page behind. Watch for the new heading and update then.
    const update = () => {
      const title = currentTitle();
      if (title !== document.title) {
        document.title = title;
        setAnnouncement(title);
      }
    };

    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    // Give the lazy page a chance to render, then take whatever heading is
    // present (covers routes whose heading never changes).
    const timer = window.setTimeout(() => {
      update();
      observer.disconnect();
    }, 1500);
    update();

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [location.pathname, location.search, location.hash]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true" role="status">
      {announcement}
    </div>
  );
}
