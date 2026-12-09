import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const APP_NAME = 'HANGUL 60';

function currentTitle(): string {
  const heading = document.querySelector('main h1')?.textContent?.replace(/\s+/g, ' ').trim();
  return heading ? `${heading} · ${APP_NAME}` : APP_NAME;
}

/** Keeps the document title and screen-reader page announcement in sync on route changes. */
export function RouteAnnouncer() {
  const location = useLocation();
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const title = currentTitle();
    document.title = title;
    setAnnouncement(title);
  }, [location.pathname, location.search, location.hash]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true" role="status">
      {announcement}
    </div>
  );
}
