const PREFIX = 'hangul60:onboarded:';

/** True once the student has opened or dismissed the welcome guide on this device. */
export function hasOnboarded(userId: string): boolean {
  try {
    return localStorage.getItem(`${PREFIX}${userId}`) === '1';
  } catch {
    return false;
  }
}

export function markOnboarded(userId: string): void {
  try {
    localStorage.setItem(`${PREFIX}${userId}`, '1');
  } catch {
    // Storage can be blocked; the guide simply appears again next time.
  }
}
