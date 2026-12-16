// Real Web Push subscriptions.
//
// Flow: Settings toggle -> notification permission -> PushManager.subscribe
// with the public VAPID key (VITE_VAPID_PUBLIC_KEY, safe to ship) -> row in
// Supabase `push_subscriptions` (RLS: own rows only). The private VAPID key
// never reaches the browser; the send-push-reminders Edge Function holds it.
// Setup steps: docs/PUSH_NOTIFICATIONS.md.
//
// Every failure is a typed status, never a throw, so the UI can stay honest:
// until the owner sets the VAPID key + runs the migration, enabling the
// reminder still gives the in-tab reminder and says push is not configured.

import { supabase } from './supabase';

export type PushStatus =
  | 'subscribed'
  | 'unsubscribed'
  | 'unsupported'
  | 'denied'
  | 'not-configured' // no VITE_VAPID_PUBLIC_KEY in this build
  | 'not-signed-in'
  | 'table-missing' // migration 0011 not applied yet
  | 'error';

export interface PushResult {
  status: PushStatus;
  detail?: string;
}

// Public VAPID key for hangul60.pages.dev — safe to ship in the bundle.
// Baked in as a fallback because the Cloudflare build variable did not
// reach the production build; VITE_VAPID_PUBLIC_KEY still takes precedence
// so the key can be rotated via env without a code change.
export const FALLBACK_VAPID_PUBLIC_KEY =
  'BJYIWkQF9q2ne-7q4xzuhnYDhn0W9YZ_-mH7TbTqf1tGD5b_iblqTj3d7U7sHifO5umCuz2iBy3Hjbazs1XW6r0';

export function resolveVapidPublicKey(envValue: string | undefined): string {
  const fromEnv = (envValue ?? '').trim();
  return fromEnv.length > 0 ? fromEnv : FALLBACK_VAPID_PUBLIC_KEY;
}

const VAPID_PUBLIC_KEY = resolveVapidPublicKey(
  import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined,
);

export function pushConfigured(): boolean {
  return VAPID_PUBLIC_KEY.length > 0;
}

export function pushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

/** iOS only exposes Web Push to an installed (Home Screen) PWA. */
export function isIosBrowserNotInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios) return false;
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return !standalone;
}

/** VAPID keys are base64url; PushManager wants the raw bytes. */
export function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(normalized);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

export function arrayBufferToBase64Url(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  if (!pushSupported()) return null;
  try {
    // PWAUpdatePrompt registers /sw.js in production; register here too so
    // subscribing also works if Settings is reached before that effect ran.
    return await navigator.serviceWorker.register('/sw.js');
  } catch {
    try {
      return await navigator.serviceWorker.ready;
    } catch {
      return null;
    }
  }
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await registration();
  if (!reg) return null;
  try {
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /push_subscriptions/.test(error.message ?? '') &&
      /(does not exist|not find|schema cache)/i.test(error.message ?? '')
  );
}

export interface PushPreferences {
  time: string; // HH:MM
  language: 'en' | 'bn';
}

function subscriptionRow(sub: PushSubscription, userId: string, prefs: PushPreferences) {
  return {
    endpoint: sub.endpoint,
    user_id: userId,
    p256dh: arrayBufferToBase64Url(sub.getKey('p256dh')),
    auth: arrayBufferToBase64Url(sub.getKey('auth')),
    reminder_time: prefs.time,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    language: prefs.language,
    enabled: true,
    updated_at: new Date().toISOString(),
  };
}

export async function subscribePush(prefs: PushPreferences): Promise<PushResult> {
  if (!pushSupported()) return { status: 'unsupported' };
  if (!pushConfigured()) return { status: 'not-configured' };
  if (!supabase) return { status: 'not-signed-in' };

  const { data: auth } = await supabase.auth.getUser();
  const userId = auth.user?.id;
  if (!userId) return { status: 'not-signed-in' };

  let permission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch {
      /* fall through to the check below */
    }
  }
  if (permission !== 'granted') return { status: 'denied' };

  const reg = await registration();
  if (!reg) return { status: 'error', detail: 'service worker unavailable' };

  let sub: PushSubscription;
  try {
    sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
      }));
  } catch (error) {
    return { status: 'error', detail: error instanceof Error ? error.message : String(error) };
  }

  const { error } = await supabase
    .from('push_subscriptions')
    .upsert(subscriptionRow(sub, userId, prefs), { onConflict: 'endpoint' });
  if (error) {
    if (isMissingTable(error)) return { status: 'table-missing' };
    return { status: 'error', detail: error.message };
  }
  return { status: 'subscribed' };
}

export async function unsubscribePush(): Promise<PushResult> {
  const sub = await currentSubscription();
  if (sub && supabase) {
    // Best effort: remove the server row first so no push is sent to a
    // subscription the browser is about to drop.
    await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
  }
  if (sub) {
    try {
      await sub.unsubscribe();
    } catch {
      /* already gone */
    }
  }
  return { status: 'unsubscribed' };
}

/** Keep the stored reminder time/language in step with Settings changes. */
export async function syncPushPreferences(prefs: PushPreferences): Promise<void> {
  if (!supabase || !pushConfigured()) return;
  const sub = await currentSubscription();
  if (!sub) return;
  await supabase
    .from('push_subscriptions')
    .update({
      reminder_time: prefs.time,
      language: prefs.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      updated_at: new Date().toISOString(),
    })
    .eq('endpoint', sub.endpoint);
}
