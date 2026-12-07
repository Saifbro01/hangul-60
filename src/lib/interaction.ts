// Tracks whether the visitor has interacted with the page at least once.
// Browsers only allow audio to start after a user gesture, so auto-play waits
// for this flag instead of fighting the browser policy.

let interacted = false;
let listening = false;

function mark(): void {
  interacted = true;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem('hangul60:interacted', '1');
  } catch {
    // Storage blocked: the in-memory flag is enough for this page view.
  }
}

function ensureListeners(): void {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  try {
    if (sessionStorage.getItem('hangul60:interacted') === '1') interacted = true;
  } catch {
    // Ignore blocked storage.
  }
  const once = () => {
    mark();
    window.removeEventListener('pointerdown', once);
    window.removeEventListener('keydown', once);
  };
  window.addEventListener('pointerdown', once, { passive: true });
  window.addEventListener('keydown', once);
}

export function hasInteracted(): boolean {
  ensureListeners();
  return interacted;
}
