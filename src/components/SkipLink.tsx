import type { MouseEvent } from 'react';
import { useSettings } from '../contexts/SettingsContext';

export function SkipLink() {
  const { t } = useSettings();
  const focusMain = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = document.querySelector<HTMLElement>('main') ?? document.querySelector<HTMLElement>('#root');
    if (!main) return;
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  };

  return (
    <a href="#main-content" onClick={focusMain} className="skip-link">
      {t('Skip to main content')}
    </a>
  );
}
